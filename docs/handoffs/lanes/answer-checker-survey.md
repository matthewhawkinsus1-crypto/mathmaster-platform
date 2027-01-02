# Lane: the answer-checker survey

- **Branch:** `claude/lane-answer-checker-survey`, from `main` `fb879ab8`.
- **Scope:** read only. No question, no grader and no file under `functions/` or `src/` was changed. Brief from the integrator lead, 2026-12-19.
- **Report:** `docs/plans/2026-12-19-answer-checker-survey.md`. Status: **second version, after the audit of 48ba1fe2 ("confirmed with corrections")**.


## Polish notes

Things seen in passing that fall short of a commercial product. Newest at the top. Raised only; nothing here is fixed by this lane.

| where (screen and how to reach it) | what a visitor sees | embarrassing in a demo: yes or no | who sees it: student, teacher, administrator, visitor | file and line if known | made-up data used |
| --- | --- | --- | --- | --- | --- |
| Any lesson question that asks for a set, with a fraction in the answer. Type `{3, 1/2, -2}` as the box's own example is written, with spaces | The braces close after the 3 and the fraction swallows them: {3,}1 over 2, then −2}. Marked wrong. Without spaces, a set that ends in a fraction gets a second closing brace | yes | student, teacher (preview) | `src/MathInput.jsx`, the space key; `src/platform/math/typedFractionEntry.js`, `AFTER_FRACTION_KEY` | the lesson's own question `rfh-cw-4`, typed in the app's question component in the sealed rig, main `c31cb695c` |
| Any lesson question that asks for a set | The empty box shows `1, 2, 3` as its example. Typed that way, without braces, a right answer is marked wrong. The sentence above the box does say braces | yes | student, teacher (preview) | `describeBoxPlaceholder`, `src/platform/interaction/answerFormatHints.js`, line 260 | the same question and rig |
| My Math Path, any question that asks for a point | `-2, 0` without brackets is marked wrong; the same answer is right in every lesson | no | student | not traced | the bank's own questions, marked by the server's code |
| Any math answer box, worst in a number box: open a question that asks for a number and type the number and its unit in words. Polish walk row 335; claimed above | Letters turn into math symbols while typing. "40 visitors" shows as "40visit ∨ s", "40 candles" as "40c ∧ les", "40 adults" as "40adu < s", "40 points" as "40po" and an integral sign with an empty box, "40 floors" as "40" and an s in floor brackets. The space after the number is lost as well. The unit patch marks these right; it does not change how they look | yes | student, teacher (preview), visitor | `src/platform/math/mathInlineShortcuts.js`, which already turns off two such shortcuts | the words typed into the real answer box on the test page `tests/browser/answerRoundTrip.html`, main `53cb8403c` and `870b3d781`; 121 of 215 words garbled |
| My Math Path, one Algebra I question | Some of its answer boxes are not marked. Detail with the owner | yes | student | detail with the owner | the bank's own question, issued and marked by the server's code; not looked at on screen |
| Live Challenge, a student's round, on a question the round cannot draw | A red box: "This question cannot be answered safely in Live Challenge. Replace this round before students play." It is written for the teacher and shown to the student, who cannot replace a round | yes, if it appears. Main's own draws from the bank never reach it; the Live Challenge patch adds a safeguard | student | `src/components/liveChallenge/LiveChallengeFieldQuestion.jsx`, line 274 | none; read in the code |

## Worked examples

A worked example matter, mended by the worked-example patch: detail with the owner. Raised 2026-12-22 20:53 UTC; the patch is `WORKED-EXAMPLE-NUMBERS-ARE-NOT-ANSWERS.on-similar-problem.patch`.

## Claim: typed words in a number box stay words (polish walk row 335)

Claimed 2026-12-23 00:49 UTC. **Cut since, with the lead's word, 2026-12-23 01:37 UTC:** `slice-patches/NUMBER-BOX-KEEPS-TYPED-WORDS.patch`. It changes three files, not the six claimed below. It waits for the owner's yes. Measured on main `870b3d781`, in the real answer box in a browser window of 1366 by 768 (the test page `tests/browser/answerRoundTrip.html`, not a whole lesson screen). The fix was tried by changing the running page only.

**Why it happens.** The math editor has 174 shortcuts made of letters. It swaps one for its sign as soon as its last letter lands, even inside a longer word: "or" in "visitors", "and" in "candles", "int" in "points", "lim" in "millimeters", "lt" in "adults", "floor", "log", "sub", "not", "nn", "of", "mi", "sec", "deg".

**Which boxes.** Every box built on `src/MathInput.jsx`: 33 files use it. I tried ten words in six other kinds of box (expression, equation, inequality, interval, set, ordered pair) and all ten were garbled in each. The secure test's field already keeps "and" and "or" as words, for this reason, but not the rest.

**Which words.** Of 215 typed (units and common nouns), 121 are garbled on main.

**The smallest fix I would propose, for number boxes only:**

- Drop the letter shortcuts, except the ones a number can hold: pi, theta, sqrt, cbrt, nthroot, infinity, deg, log, ln and the sine family.
- Those (but not the roots) become a sign only when they stand alone: no letter just before, and undone when the word goes on ("pi" becomes π, "pies" goes back to letters).
- Signs that are not letters, such as * and %, stay as they are.
- **Why number boxes only.** In an expression or inequality box "x<3orx>5" and "2pir" are mathematics, and a "stands alone" rule would break them.

| | Main | With the fix |
| --- | --- | --- |
| Words garbled, of 215 | 121 | 1 ("logs") |
| Marked differently, of 1,933 typed answers | | 20, all wrong to right |
| Right to wrong | | 0 of these. **Not true in general:** the audit found "times", now kept |

**It cannot keep the graded value the same, and I want that said plainly.** What the box shows and what it sends are one thing: "40 visitors" is sent today as `40visit\lor s` and would be sent as `40visitors`. There is no separate display code to change. The marking reads that text with its own code on the server. What stays the same is the verdict: nothing that was right becomes wrong. The 20 that change are a right number with the box's own unit, as the owner's Q154 asks. With the unit patch in place, 12 change.

**No number answer in the content needs a dropped shortcut.** Of 381 different keys written out for number boxes, none holds a letter. Another 339 are filled in by a generator: I drew every version of every bank and secure-test question 5 times, 15,780 number keys, and none holds a letter either.

**Files:** `src/platform/math/mathInlineShortcuts.js` (the rule), `src/MathInput.jsx` (apply it when told the box is a number box), and one line each in `src/MultiAnswerGrader.jsx`, `src/components/student/PathResponseFields.jsx`, `src/components/liveChallenge/LiveChallengeFieldQuestion.jsx` and `src/components/assessment/SecureMathAnswerField.jsx` to say so. Tests: `tests/platform/mathInlineShortcuts.test.mjs`, `tests/browser/mathEntryContract.mjs`. No file under `functions/`. None of these files is in a first load.

**One ruling it touches.** `mathInlineShortcuts.js` records the owner's decision of 18 December 2026: every shortcut except `xx` and `+-` stays. This narrows it for number boxes, so it needs his yes.

**A limit of the unit patch, found here.** It does not read back a few more words the box rewrites: coffees, offices, roofs, vacuums, grades, graduates, models, modules, deliveries, supermarkets, dividends, propellers. They are refused, as on main. This fix would settle them, because the box would no longer rewrite them.

## For the options-shuffle lane

**The finding.** A question can carry one shared list of options, or give each of its boxes its own list. The server shuffles the shared list. It never shuffles a box's own list. Nothing here is changed.

**The line.** `functions/shared/pathQuestionGeneration.mjs`, main `53cb8403c`, lines 781 to 783, in `generatePathInstance`: `filled.choices` is shuffled with the draw's own random numbers. `filled.responseFields[n].choices` is not.

**How I issued the boxes.** For every active question in `functions/seeds/pathQuestionBank` and `functions/seeds/secureAssessments`, and every version (`effectivePathVariants`), I made 6 draws with `mathPath.instantiateQuestion`, then `buildIssuePlan` and `buildSanitizedQuestion`, and read the order of the options sent. A key is matched by the option's id **or its label**: 96 secure boxes are keyed `Yes` or `No` with ids `yes` and `no`.

**The counts: 984 boxes, all in the authored order in every draw.**

| Options in the box | Right one 1st | 2nd | 3rd | 4th |
| --- | --- | --- | --- | --- |
| 2 | 466 | 274 | | |
| 3 | 110 | 3 | 2 | |
| 4 | 1 | 128 | 0 | 0 |
| **All** | **577** | **405** | **2** | **0** |

Where they are: Algebra I bank 103, Algebra II bank 209, the district DOL 2 test 576, the Algebra II Honors unit test 96. My first figure for "first", 551, was too low: it missed boxes keyed by label.

**The clearest case is three options: the right one is first in 110 of 115.**

**Orders that matter, as far as I saw.** I looked for them with word patterns over every option list, and read the lists those found. I did not read all 984 boxes one by one.

| Order | Boxes | Why |
| --- | --- | --- |
| Yes, No | 250 | The usual order; two options only |
| `<`, `≤`, `>`, `≥` | 128 | `mm_district_dol2_q07`, `leftComparison` and `rightComparison`: a keypad's order |
| `x`, `y` | 128 | `mm_district_dol2_q07` and `q11`, `variable` |
| 0, 1, 2 (one box: 1, 2, 0) | 4 | A count, such as `real-zeros` and `extraneous-count` |
| Increasing, Decreasing, Constant | 1 | `mm_A_2A_v2_context-domain-range`, 4th version, `behavior` |
| Candidate A only, Candidate B only, Both candidates | 1 | `mm_A2_3D_v2_table-invalid-candidate`, 2nd version, `decision` |
| "All real x" last | 4 | `mm_A2_2D_v2_right-` and `left-quadratic-root-composition`, `f-domain` and `g-domain` |

- **No list says "all of the above" or "none of the above",** and no option points at another by its place or letter.
- **202 versions have two or more boxes with the same list**, such as the axis labels "Time t" and "Water amount V". Shuffled apart, the same two options would swap places from one box to the next. One order for the whole question would read better.

**Three things to know before cutting.**

1. **The id sent to the student is made from the option's place** (`choiceRuntimeId`, `functions/lib/mathPath.js`: the authored id and the index). So the order must be fixed before `buildIssuePlan` and `buildSanitizedQuestion` both read it. In `generatePathInstance` it is.
2. **The random numbers.** The shared shuffle draws from the same stream as the question's numbers, after them. A new shuffle placed after it leaves every number and the shared order as they are.
3. **Live Challenge draws again when it grades.** A round open during the deploy would hold options with other ids. The release step in LIVE-CHALLENGE-LEVEL-NOT-ASKED's note, "no round or dry run open", covers it. Items already issued in My Math Path and tests keep their order.

**A shuffle will not repair this one.** In the district DOL 2 test the answer to these boxes is the same in all 64 versions: `q01` association Yes and causation No; `q07` both comparisons `≤`, and `y`; `q11` `x`; `q12` A and C a function, B not. Two students with different versions have the same answers there. That is content, for a ruling.

## Latest, newest first (UTC from the clock)

- **2027-01-02 03:21 UTC. Track 16: `answer-forms` 01 is cut again for `main` `39d45ba78f`, and all three sets are cut once on Monday's end tree `a709300a41d6`.**
  - For `main`: new sum `ea3869c83580`, one import line moved; end `c7e117697de4`; ledger passes as ONE merge; closest tests of the three sets 2,689, 2,823 and 2,906, 0 fail; the built site unchanged with the switch off.
  - For Monday: folders `on-monday-a709300a41d6/`; ends `26850ee4752f`, `a470f6cc5d6c`, `6fe69a64914a`; ledger passes. Code differs only where two of our files meet Monday's look-alike characters. Running: the whole suite on `a470f6cc5d6c` and the comparison of every answer. Both auditors are asked to read. NOT READY.
- **2027-01-02 02:57 UTC. Track 16: the open questions for the owner, in plain words, newest wording** (sent to the lead at his order; every example run on `main` `39d45ba78f`). The lane recommends yes to each.
  - **AC1.** May a set of answers be right without the curly marks? The answer is {-8, -6}; a student types `-8, -6` or `x = -8 or x = -6`. Today wrong; after, right. A wrong, missing or extra number stays wrong.
  - **AC2.** May `±5` be right for 5 and -5? The answer is {-5, 5}; a student types `±5`. Today wrong; after, right. 20 boxes.
  - **AC3.** May a point be right without its brackets? The answer is (6, 1); a student types `6, 1` or `x = 6, y = 1`. Today My Math Path marks both wrong; after, both right. The boxes of our lessons already take `6, 1`.
  - **AC13.** Should Tests stay strict about AC1 to AC3? A student types `-8, -6` on a Test. Today wrong; after, still wrong on a Test and its Corrections, and right in lessons, My Math Path and Live Challenge.
  - **AC12.** May a number or expression typed another usual way count in the lesson tools? A quotient is `x^2+7x+6`; a student types `x²+7x+6`. Today wrong; after, right. So also `2,460` and `3 1/2`. 98 questions; built for four tools.
  - **AC24.** May a mixed number in brackets be right? The answer is 5/2; a student enters (2½) with the fraction key. Today wrong; after, right.
  - **AC25.** May the box build a mixed number typed with the space bar inside brackets or a root? A student types `(2 1/2)`. Today the box breaks it; after, it shows (2½). With AC24.
  - **AC23.** May one more Grade 6 question, the eleventh, send a decimal back where it asks for a fraction? "35 cents is what fraction of one dollar?"; a student types `0.35`. After, the box asks for a fraction and no try is used.
  - **The two sentences of 02b.** Is the wording right? For "Solve 2x + 3 > 7", a student types `2x + 3 > 7`: "That is the question. Write the answer." A student types `2x > 4`: "Solve the inequality first." No try is used.
  - **AC-BYTES.** May each Home grow by 5 bytes, with all of it in? The fraction mends alone add 15; sign-in does not change. Measured on `main` `39c9edb0c258`.
  - **AC5** (not built). May `f(x) = 2x` be right where the answer is `y = 2x`? Today wrong; after, right, but not where the question has two equations, gives y a meaning or asks for y =. 41 questions.
  - **AC6** (not built). May a correctly rounded decimal be right where no exact value or fraction is asked? The answer is 1/3; a student types `0.333`. Today wrong; after, right; `0.33` stays wrong. 23 boxes, and 5 more.
  - **AC8** (not built). Should My Math Path ask again when half an equation is typed, as lessons do? The answer is `y = 2x + 3`; a student types `2x + 3`. Today it is marked wrong and a try is used; after, the box asks for the full equation. 230 boxes.
  - **AC9** (not built). May two Algebra II honors questions that say "use long division" ask for the lines of the division, as the others do? The example is with the owner.
  - **Not to be asked:** AC7, answered by Q850, Q851 and Q853; AC10 and AC11, withdrawn.
- **2027-01-02 02:57 UTC. Track 16, light check on `main` `39d45ba78f`.** `fractions-as-typed` applies unchanged, end `4119b03feab4`; `unworked-answers` on it, end `9f6226f00a8b`; the ledger passes for each as ONE merge.
  - `answer-forms` 01 no longer applies: one line of `vite.config.js`, where `main` has a new import beside ours. Every other hunk applies. Not cut again before the lead says so. Closest tests of the first two sets are running.
- **2027-01-01 05:19 UTC. Track 16: the answer forms with their switch ON, in a scratch copy: fourteen browser jobs green, two tools checked by hand, a Test keeps its form.** The whole suite names ten tests that say how the switch ships and move with it; nothing else fails. The list is in the folder's README. Nothing is running.
- **2027-01-01 01:40 UTC. Track 16: `answer-forms` 01 to 04 has every run asked of it, switched off, on `main` `39c9edb0c258`** (end `e8899d5488cc`): whole suite 25,226 tests, 0 fail, 2 skipped; tools 2,165, 0 fail; eleven browser jobs green; the built site unchanged while the switch is off. No browser job has run with it on.
  - So all three sets of the lane are ready and wait for the owner. Nothing heavy is running.
- **2026-12-31 23:15 UTC. Track 16: the answer forms, off and on, compared on `main` `39c9edb0c258`.** Off, not one of 856,987 answers is marked otherwise than without the files. On, no Test answer changes. The remaining browser jobs on `e8899d5488cc` are running; not ready until they are in.
- **2026-12-31 22:59 UTC. Track 16: `unworked-answers` 00 to 08 has every run asked of it, on `main` `39c9edb0c258`** (end `974c0b1a035e`): whole suite 25,143 tests, 0 fail, 2 skipped; tools 2,165, 0 fail; two emulator suites; thirteen browser jobs, all green; both audits.
  - First load from this `main`: 0 at sign-in, +5 bytes on each Home, with `fractions-as-typed` in it.
  - It waits for the owner: the wording of the two sentences, the eleventh box (08), then the merge and the release, each by number.
- **2026-12-31 20:55 UTC. Track 16, on `main` `39c9edb0c258`: both whole suites green; one browser check of `main` has to follow 02b.** `883ef6cebbdd`: 25,143 tests, 0 fail. `170989946170`: 25,226, 0 fail. Emulator suites 870 and 168 on each, 0 fail.
  - Nine of the ten browser jobs green. The tenth failed because an old check expects a question typed back to be sent and graded wrong; it is now held (Q846). 02b carries the check, new sum `68b1040e7ab6`; ends `974c0b1a035e` and, with the answer forms, `e8899d5488cc`.
  - Both new sentences seen on My Math Path, a lesson, Live Challenge and a Test. The jobs that type a question back are running on both ends. Nothing past `fractions-as-typed` is ready.
- **2026-12-31 16:45 UTC. Track 16: `main` `39c9edb0c258` is called good; the heavy runs have started on it, one at a time.** Order: whole suite on `883ef6cebbdd` (running since 16:44), whole suite on `170989946170`, then the emulator suites and the browser jobs. Fresh installs first.
  - Q928 (an unworked division as an answer): this lane's set does not do it. How the two stand to each other is with the lead. Nothing is built.
- **2026-12-31 15:32 UTC. Track 16: `main` is now `39c9edb0c258`; every file of the lane applies there unchanged.** Light check only: the switch ledger passes for each set as ONE merge; closest tests, 0 fail in each.
  - `fractions-as-typed`: end `615c71011d1e`, 2,892 tests. With `unworked-answers`: end `883ef6cebbdd`, 3,026. With `answer-forms`: end `170989946170`, 3,109.
  - Not run there: the whole suites and the browser jobs. They wait for the word that the new `main` is good.
- **2026-12-31 08:52 UTC. Track 16: the first half of the list is corrected after a check on the real lesson page.** Step-by-step equations, systems and sorts come out; 2 long divisions and 7 questions with no box for the work stay. AC10 is proposed for withdrawal and AC9 for the 2 only; the lead has the words.
  - The switch ledger passes when 01, 02 and 03 land as ONE merge on `06614a7ee2e2`, and so do the two later sets with them.
- **2026-12-31 08:25 UTC. Track 16: `fractions-as-typed` 02 and 03 have every run asked of them, on `main` `06614a7ee2e2`; each waits for the owner's yes (AC24, AC25).**
  - Whole suite: 02 25,074 tests, 0 fail; 03 25,076 tests, 0 fail; 2 skipped in each; tools 2,165, 0 fail. 02's two emulator suites, with the right package: 870 and 168, 0 fail.
  - The ten browser jobs on `126d43480b32` (01, 02 and 03 together): all green, in CI's fonts; the 172 math box cases are among them. The other 65 that CI plans were not run.
- **2026-12-31 04:58 UTC. Track 16: two runs are to be repeated, both because of this lane's own set-up.**
  - The 172 cases of 03 in the real math box ran through a linked package folder, so the page was drawn in stand-in fonts. The cases read what is typed, not widths; they run again on a copy, and do not count until then.
  - The two emulator suites of 02 on the new `main` passed (870 and 168, 0 fail) with an older version of one server package. They run again with the right one.
  - The whole suite of 02 on the new `main` is still running; 03's follows, then the ten browser jobs. Nothing new is cut on `main` until the integrator posts it.
- **2026-12-31 03:59 UTC. Track 16: `main` is now `06614a7ee2e2`; every file of the lane applies there unchanged.** The second early fix was green on the whole suite over the main before (25,072 tests, 0 fail); it runs again on the new one, then the third, then the browser jobs.
- **2026-12-31 03:01 UTC. Track 16: `fractions-as-typed` 01 has every run asked of it** (`0e2dc06006da`, tree `80a2922d6945`): whole suite, tools, two emulator suites, two browser jobs, an audit's TAKE, and seen on a built page. Its row goes to the lead.
  - The whole suite on 02 is run again from the start: the first run was spoilt by this lane's own leftover servers and cut off.
- **2026-12-31 02:07 UTC. Track 16: the first fix that goes ahead is green on the whole suite** (`80a2922d6945`: 25,067 tests, 25,065 pass, 0 fail, 2 skipped; tools 2,165, 0 fail). Browser jobs still owed.
  - **Audit one:** TAKE on the math box fix as well; its three extra cases are in (tree `bb47a016c9ef`). So every file of this lane's set has a TAKE.
  - **Running:** the whole suite on the second fix, then the third.
- **2026-12-31 01:46 UTC. Track 16: both audits have confirmed the whole stack on its newest cuts** (end `af92767198d4`, answer forms `cffb525cc490`), once the whole suite and the browser jobs are green there. The first load of the whole set is on its page.
- **2026-12-31 01:42 UTC. Track 16: the math box fix also covers roots, points and square brackets,** from audit one's typing. `fractions-as-typed/03` cut again, tree `d42dfa137164`. Audit one's TAKE stands on 03 to 06 and 08 of the stack and on answer forms 04.
- **2026-12-31 01:31 UTC. Track 16: a third small fix, for the math box itself: a mixed number typed inside brackets with the space bar.** `slice-patches/fractions-as-typed/03`, tree `dc5ab4f0bfbb`. Seen broken, then right, in the real math editor behind the seal. It waits for the owner's yes and an audit.
- **2026-12-31 01:23 UTC. Track 16: the whole stack is cut again over the two fixes that go ahead, with both audits' changes in.** New end `af92767198d4`, answer forms `cffb525cc490`.
  - **Audit one:** TAKE on both fixes that go ahead; the words for the owner on the second are corrected. **Audit two:** TAKE on 00, 01, 07; one change each in 02, 02b and answer forms 01, all made.
  - **Running:** the whole suite on the first fix, then the second. The stack's own suite comes after. Nothing is READY.
- **2026-12-31 00:57 UTC. Track 16: two small fixes go ahead of the rest, by the integrator's ruling.** `slice-patches/fractions-as-typed/`: a fraction as the math editor writes it (tree `80a2922d6945`), and a mixed number in brackets (tree `de8da716f5e6`, waits for the owner). The whole suite runs on each in turn; the run on the larger stack was stopped for them.
- **2026-12-31 00:41 UTC. Track 16: 09 is new, a fault of `main` mended apart: a right mixed number in brackets was marked wrong.** It waits for the owner's yes. 02c stands alone on `main` `666581f983f9` (tree `80a2922d6945`).
  - **The counts for 01 and 02 on the newest cuts did not move.** **Running:** the whole suite on `db35410ca8f9`.
- **2026-12-31 00:26 UTC. Track 16: audit one's first findings are in; 01, 02 and 02c to 08 are cut again.** The math editor writes a fraction of single digits without braces, and three of the rules did not know it: right answers were held back. New end `db35410ca8f9` (answer forms `b6cb94b6ff66`).
  - **Running:** the whole suite on that end, the counts, and the breaks on purpose. Nothing is READY.
- **2026-12-31 00:12 UTC. Track 16: 02b and 07 cut again; the other sums stand.** The whole suite turned two tests red under 02b, both pins of a line's wording; the patch now carries them. Breaking the new patches on purpose showed six gaps in their tests; they are closed, 23 of 23.
  - **Next:** the whole suite on the mended end `6c9f4b7822d2`, then on `227bcac4fa86` for the answer forms. Nothing is READY.
- **2026-12-30 23:55 UTC. Track 16: every file applies unchanged to the new `main` `666581f983f9`; both audits are asked to read.** Trees on the two pages. Closest tests there: 489 and 97, 0 fail; ledger 0. The whole suite must run again on `242d6acb8827` and on `d30dc958371b` before anything is READY.
- **2026-12-30 23:21 UTC. Track 16, unworked answers: the eleventh fraction box is a last step of its own (08), so that a no takes it out alone (AC23).** 03 to 07 are cut again without it. With 08 the end is the same tree, so the whole suite now running still counts.
  - **The counts are taken again on these trees and did not move:** 100,643 answers, none change under 01 or 02; 8 questions change under 01, 28 under 02, 32 with the four labels.
- **2026-12-30 23:15 UTC. Track 16: the owner has said yes to AC14 to AC22. Everything is cut again on `main` `4c57c407a3e5`, eleven files.** `slice-patches/unworked-answers/`.
  - **New, 02b:** a student who types the question back, or an inequality not yet solved, reads what to do in one short line, and no try is used. The words wait for the owner's yes.
  - **New, 05 to 07:** the decimal setting, the simplest-form setting, and a pasted > or < read as the sign.
  - **First load:** nothing is added by 00 to 02b, except 1 byte on the teacher's Home by 00 alone.
  - **Answer forms:** cut again on top, four files. A Test takes a set or a point only as it is asked for (AC13, with the owner).
  - **The cut before** (00 to 02) finished its whole suite: 26,206 tests, 26,204 pass, 0 fail, 2 skipped; tools 2,175, 0 fail.
  - **Running:** the whole suite on 00 to 07. **Then:** the counts again, emulator suites, browser jobs, and the audits. Nothing here is READY.
- **2026-12-30 21:59 UTC. Track 16, unworked answers: re-cut on the lead's rulings.** `slice-patches/unworked-answers/`, six files now.
  - **01b is new:** the two lines of a test of `main` that follow 01 are in a file of their own. The two land as one step, on the owner's yes (AC19).
  - **02 fires only where a solved inequality is asked for in words:** 28 questions, not 44. **04 is new, content:** four lesson labels say which letter to solve for; with it, 32.
  - **Running:** the whole suite on 00 to 02 over the integrator's new end. Nothing goes back to audit as ready before it is green.
- **2026-12-30 21:46 UTC. Track 16, unworked answers: 00, 01 and 02 cut again on audit two's findings.** It took 00 and 02 with changes and said "not yet" to 01: right answers were refused in a few cases. All its points are in, each with a test, and no existing test had to be loosened for them.
  - **Counts now:** of 100,643 answers none change under either rule. 01 changes 8 questions, 02 changes 44. 00 no longer changes the file that audit two measured in the first load; the measure is to be run again.
  - **Running:** the whole suite on 00 to 02 over the integrator's new end. **Next:** the decimal and simplest-form settings.
- **2026-12-30 21:26 UTC. Track 16: the whole suite is green on answer-forms 1 to 3 together; 01 of the unworked answers cut again; 03 cut.**
  - **Answer forms 1 to 3,** tree `d66d2ee672af`: 25,640 tests, 25,638 pass, 0 fail, 2 skipped; tools 2,165, 0 fail. Patch 1 on its own tree is still owed.
  - **Unworked answers:** 01 is now `ca1010843625`; its old cut turned one test red that pinned the fault itself. 03 is content: the owner's fraction setting on ten boxes that lack it. Not applied; it needs his yes and a bank publish.
  - **Running:** the whole suite on 00 to 02 over the integrator's new end. **Next:** the decimal and simplest-form settings (AC15, AC16), then the small sign mend (AC17).
- **2026-12-30 20:51 UTC. Track 16, unworked answers: 01 and 02 cut again on a new 00.** Track 17 found that a student with a translated prompt was told one mark by the screen and given another by the server. Two older rules do it on `main` today. 00 cures all of them where they read the question's words. The counts of 01 and 02 did not move. The first cuts are withdrawn.
  - **Not run yet:** the whole suite (next, on 02's tree), emulator suites, browser jobs, first load, an audit of the new cuts.
- **2026-12-30 20:40 UTC. Track 16, new order from the integrator: unworked answers first.** Two rules are cut, one patch each, no switch: `slice-patches/unworked-answers/`. What each refuses is in its patch; detail with the owner. On the integrator's posted end, tree `ae1bfe9d3e2f`.
  - **Proof:** of 100,643 answers, 6 change under 01 and 0 under 02, and each is the refused form. 9 and 45 questions are touched. Counts only on the page.
  - **Not run yet:** the whole suite, emulator suites, browser jobs, first load, an audit. The near tests are running.
  - **Next:** the form asked for (fraction, decimal, lowest terms), then the recorded steps behind a switch. Patch 4 of the answer forms and the browser jobs for 2 and 3 wait behind this.
- **2026-12-30 19:57 UTC. Track 16, patch 4 cut: the Representations board and the Matrix Lab.** `slice-patches/answer-forms/04-BOARD-AND-MATRIX-LAB-FORMS-WRITTEN-ANOTHER-WAY.patch`, on patch 3, same switch, off; also over the newer trial. Off: 119,369 answers as before. On: 18,980 change, each to what the same value written plainly gets today. Not run yet: the built site, the whole suite, a browser, an audit.
  - **Correction:** the README named a wrong tree for the base of patch 1. It is `73912a073639`; the commit and every tree after were right.
  - **Patch 1 is not ready:** the whole suite ran on the withdrawn cut, one table row away, and not on its own tree.
- **2026-12-30 19:44 UTC. Track 16: every run owed for patch 1 is green.** Nothing is owed on it now but the owner's yes to the forms (AC1 to AC3, AC13).
  - **Browser jobs:** five of five with the switch off, five of five with it on. The two that were red with timeouts passed when run again alone, so the memory was the cause.
  - **Emulator suites:** challenge-finish 897 of 897 and callable-boundaries 168 of 168, off and on.
  - **Running:** the whole unit suite on patch 3's tree, which holds all three patches, then on the same three over the newer trial. After that, browser jobs for 2 and 3. Next to cut: patch 4, the Linear Representations board and Matrix Lab.
  - **Public pages:** two commits, `a86a4f347d` and `3132308c5b`, put counts in place of a list, as the lead ruled. The older versions stay in the history.
- **2026-12-30 18:23 UTC. Track 16: audit two says TAKE for patches 1, 2 and 3,** each once the owner says yes and the runs still owed are green. Its point is now on the page: many of these questions ask for the braces or brackets in words, and patch 1 marks the bare numbers right there too. That goes to the owner with AC1 and AC3.
  - **Patch 1, browser jobs, switch off:** 3 of 5 green; the two `pass3-student-screens` jobs red with timeouts, in the run this lane's own builds starved. Running again alone, then all five with the switch on. Nothing heavy runs beside them.
  - **Still owed:** the emulator suites for 1; the whole suite for 2 and 3; browser jobs for 2 and 3.
  - **For a next cut, no reason to wait:** a test with a tenth power (3), `+-5` (1), three undeclared boxes (1).
- **2026-12-30 17:51 UTC. Track 16, patch 3 cut: synthetic division.** `03-SYNTHETIC-DIVISION-FORMS-WRITTEN-ANOTHER-WAY.patch`, `57b0f2aacd09`, on patch 2, same switch, off; over the newer trial, `d9c4bd165ae4`. It reads `x²` and `2,460`. Off: 338,042 answers as before, the site the same in every byte. On: 3,941 change, all upward, all right. Not run yet: the whole suite and a browser.
  - **Ledger:** 0 in one step from `9c9f13f819e7` on every tree, the bare newer trial included. The earlier "1" was measured from the wrong commit.
  - **Patch 2:** 5,576 wider near tests, 0 fail. Its counts are now 131,612 answers and 4,301 changes, from a sounder random draw. The patch is unchanged.
  - **Patch 1's browser jobs:** this lane's own builds used up the memory and browser tabs were killed at about 17:50. Two jobs were running then; if either is red it is run again alone before anything is said of it.
- **2026-12-30 17:36 UTC. Track 16, patch 2 cut: the Radical Equation workspace.** `slice-patches/answer-forms/02-RADICAL-WORKSPACE-FORMS-WRITTEN-ANOTHER-WAY.patch`, `383e8390786e`, on patch 1 and behind its switch, which is off; a second cut over the newer trial, `86a10386d649`. It reads `{-7, -2}`, `x²` and `2,025`. Off: 142,904 answers marked as before, and the site is the same in every byte. On: 4,807 change, all upward, all right. **Not run yet:** the whole suite and a browser. Patch 1's cut applies on the newer trial unchanged. Of patch 1's five browser jobs, two are green with the switch off; the rest are running.
- **2026-12-30 17:14 UTC. Track 16: the lesson tools are answered, and the whole suite is read.**
  - **List:** 98 more questions mark a correct form wrong, inside the lesson tools (T1 to T9 of `answer-checker-survey-track16.md`; 295 questions, 946 boxes, 7,300 answers). Patch 1 does not reach any of them.
  - **Patch 1, whole unit suite:** 25,628 tests, 25,625 pass, 1 fail, 2 skipped (they need an emulator). The one is `switchLedger.test.mjs`, the missing row. It ran on the withdrawn tree `e3b166a97b8a`; the present cut adds that row and nothing else, and the test passes on it. **Tools tests:** 2,165, 0 fail.
  - **Running:** five browser jobs and two emulator suites on the present tree, switch off, then on.
- **2026-12-30 16:34 UTC. Track 16, patch 1 CUT AGAIN: the switch's row was missing from the plans page, and `switchLedger.test.mjs` was red.** One line added, no code or test line changed. **Withdrawn: `7b4b17288ed2` and `fe52a8e51338`.**
  - On `225bf1b91d64`: `ab4d7399d847a44b7ead7b433482cc723441d0e6da903cf81b98fe1b4c01e2d2`, tree `335cb22daca2b85a9c42a84dc7dbd5ab1841d54f`.
  - Over the trial at `3c48a26ae7e4`: `5e0f884b7efd36e2e535f5aa8a6c02d3b32e7d98846e75d1bb348c2f1d01e9a9`, tree `0d411d0630c5f35ef42ff21d39638e1229f7ebf6`.
  - On each: `switchLedger.test.mjs` and its own tests, 77, 0 fail; ledger 0. The whole suite now running is on the withdrawn tree, so that one test will be red there.
- **2026-12-30 16:19 UTC. Track 16, patch 1 cut again over the integrator's trial:** `01-A-SET-OR-A-POINT-WRITTEN-ANOTHER-WAY.on-trial-3c48a26a.patch`, `fe52a8e513387e9edf2645aaf29a5f3f8b4e4a655b9e97020e5814476ce2ce5a`. On `3c48a26ae7e4` with 02 to 61 of the trial (tree `c6e8e9b791d1`), tree after `dada08604f83395e05944053b2c82cd63307c33b`. Same added and removed lines; one ledger record and the places in `vite.config.js` moved. Ledger 0, own tests 63 of 63, off and on proved again there.
  - Waiting on the first cut's tree: the whole suite (running), then five browser jobs and two emulator suites, switch off and on.
- **2026-12-30 16:11 UTC. Track 16: the 42 step-by-step questions left over are run, and all 42 belong in the list.** Step-by-step equations are 124 now, and (a) is 224 questions. Detail with the owner. Still not done: the typed boxes inside the lesson tools. Patch 1's whole suite is still running.
- **2026-12-30 16:09 UTC. Track 16, one form added to the list, W12: an equation multiplied or divided through by one number.** From the Algebra II hints audit's finding. 67 boxes in 47 questions refuse it where no form is named; (b) is now 289 questions. 120 more boxes name a form or have one letter alone, and are not counted.
- **2026-12-30 16:07 UTC. Track 16, patch 1 is CUT, not applied, switch off: `slice-patches/answer-forms/01-A-SET-OR-A-POINT-WRITTEN-ANOTHER-WAY.patch`,** `7b4b17288ed25a7c0e655374e917dbe396bdf6e28f5cb187536e4746bb8e6a0d`. Base `225bf1b91d64`, tree before `69f365799b5a`, after `e3b166a97b8af5e8c5c0308ae41e1b5d5ada3395`. Proof in the folder's README.
  - Off: 267,964 verdicts the same as the base's; the built site is the base's byte for byte. On: 6,981 change, all from wrong to right, none the other way.
  - Its own tests 63, 0 fail; 24 of 24 breaks seen; ledger 0; lint 0. **The whole suite is running.** Not run yet: emulator suites, browser jobs.
  - Waits for audit two and for the owner (AC1 to AC3).
- **2026-12-30 15:50 UTC. Track 16, a correction to the list `4842e1df1`: (b) is 275 questions, not 288.** I had asked the server and not the My Math Path screen. The screen already holds back an equals sign in an expression box (Q53) and a decimal or `x =` in a fraction box (Q52), with a sentence and no try used. Those 18 boxes are out. (a) stays at 182.
- **2026-12-30 15:45 UTC. TRACK 16 (the lanes lead's order of 15:20 UTC). Step 1, the list, is written:** `answer-checker-survey-track16.md`, data in `answer-checker-survey-track16/list.json`. **Base: `225bf1b91d64`** (`claude/lane-after-release-set`, tree `69f365799b5a`). Nothing in the app changed; no patch yet.
  - (a) Marked right without the work asked for: 182 questions. Detail with the owner.
  - (b) Marked wrong for a correct form: 288 questions, twelve forms. The most: `f(x) =` for `y =`, a point or a set written another way.
  - Not done: typed boxes inside the lesson tools; 42 step-by-step questions with absolute values, radicals or special answers.
  - Owner questions sent to the lead: which forms count, rounding, and what a question that asks for work must have.
- **2026-12-30 03:39 UTC. Rows 46 and 36 on main `7ee7fe4b1ead` (#1034, R5, merged): no file changed, ledger 0 in one step, no file shared with R5.** `BLANK-SUBMIT-INEQUALITY-REWRITE.on-28507a816` `95e9757c70fc` alone: tree `83583823e003`. `PATH-BANK-REGRESSION-TOLERANCE.on-second-set` `f08f0574a3c7` alone: `d29692b6f585`. Both, 46 then 36: `5a05f8258c74cfe907b1660657c0e0b0bb4b3f1c`.
  - Own and near tests on both together, once, the tests R5 changed added: 8,375 in 709 files, 8,373 pass, 0 fail, 2 skipped (`retroactiveAccommodationEmulator.test.mjs`, which needs an emulator).
  - On main `98d633ee78cd` (#1033), just before: the same, both together `28773acd90b6c29cd7d40c7efc03e2ca9c674882`; 7,455 tests in 640 files, 7,453 pass, 0 fail, the same 2 skipped. The server's packages were installed fresh from its new lockfile, and the run above uses them too.
  - The whole suite, the emulator suites and the browser jobs were last run on main `e621c17f0d0d`; they wait for the rows' turn.
- **2026-12-29 19:23 UTC. Rows 46 and 36 on main `9c66336b559e` (#1031, R6, merged): no file changed, ledger 0 in one step.** `BLANK-SUBMIT-INEQUALITY-REWRITE.on-28507a816` `95e9757c70fc` alone: tree `6d21432fdf17`. `PATH-BANK-REGRESSION-TOLERANCE.on-second-set` `f08f0574a3c7` alone: `5b19152ff823`. Both, 46 then 36: `3e27dcce9ea92f4c63670577db49859693768b64`.
  - **Neither patch touches a file R6 changed.** No server file R6 changed names the blank rule row 46 changes.
  - Own and near tests on both together, once, the tests R6 changed added: 7,451 in 638 files, 7,449 pass, 0 fail, 2 skipped. The two need an emulator (`retroactiveAccommodationEmulator.test.mjs`), which waits. The whole suite, the emulator suites and the browser jobs were last run on main `e621c17f0d0d`.
- **2026-12-29 06:26 UTC. Rows 46 and 36 on main `5196b9014aee` (#1030 merged): no file changed, ledger 0 in one step.** `BLANK-SUBMIT-INEQUALITY-REWRITE.on-28507a816` `95e9757c70fc` alone: tree `61cdb1d1993e`. `PATH-BANK-REGRESSION-TOLERANCE.on-second-set` `f08f0574a3c7` alone: `7f600d2a90f9`. Both, 46 then 36: `7b64b4294cbbe550eec7a366f8a2015dbece1502`.
  - Own and near tests on both together, once: 7,325 in 624 files, 0 fail, 0 skipped. The whole suite, the emulator suites and the browser jobs were last run on main `e621c17f0d0d`; they wait for the rows' turn.
- **2026-12-29 03:26 UTC. Rows 46 and 36 on main `f151716d8ab1` (#1028 merged): no file changed, ledger 0 in one step.** `BLANK-SUBMIT-INEQUALITY-REWRITE.on-28507a816` `95e9757c70fc` alone: tree `a487bfde7491`. `PATH-BANK-REGRESSION-TOLERANCE.on-second-set` `f08f0574a3c7` alone: `7922fa0c6904`. Both, 46 then 36: `e1bdabbf305c8fcb00232f5e8375863a0dd96dda`.
  - Own and near tests on both together, once: 7,307 in 622 files, 0 fail, 0 skipped. The whole suite, the emulator suites and the browser jobs were last run on main `e621c17f0d0d`; they wait for the rows' turn.
- **2026-12-28 22:25 UTC. Rows 46 and 36 on main `37c44e455586` (#1027 merged): no file changed, ledger 0 in one step.** `BLANK-SUBMIT-INEQUALITY-REWRITE.on-28507a816` `95e9757c70fc` alone: tree `80a3a5df9644`. `PATH-BANK-REGRESSION-TOLERANCE.on-second-set` `f08f0574a3c7` alone: `f4d9d1c434c9`. Both, 46 then 36: `15dcbc3ad0a5ffce1e10019fc7fe8636b609a65b`.
  - Own and near tests on both together, once: 7,306 in 622 files, 0 fail, 0 skipped. The whole suite, the emulator suites and the browser jobs were last run on main `e621c17f0d0d`; they wait for the rows' turn.
- **2026-12-28 15:24 UTC. Rows 46 and 36 on main `87c8d9fbd69a` (#1026 merged): no file changed, ledger 0 in one step.** `BLANK-SUBMIT-INEQUALITY-REWRITE.on-28507a816` `95e9757c70fc` alone: tree `87a06a730e07`. `PATH-BANK-REGRESSION-TOLERANCE.on-second-set` `f08f0574a3c7` alone: `e8578d49a450`. Both: `560b0e90982bc4b4ea7a6e43ee90ceb6d1d75a5e`.
  - Own and near tests on both together, once: 7,248 in 614 files, 0 fail, 0 skipped. The whole suite and the browser jobs were run on main `e621c17f0d0d`, not here: the lead says when.
- **2026-12-28 04:21 UTC. Rows 46 and 36 together on bare main, tree `19c6d70847f9`: browser jobs at the lead's word, 4 asked, 4 ran, 4 passed, once.** Shared sealed rig `308fa23a5`; the seal proved in each job, no outside address reached, 70 commands, every one exit 0.

  | Job | Commands | Minutes | Why this one |
  | --- | --- | --- | --- |
  | `student-runtime-3` | 9 | 10 | blanks and inequalities left unanswered (`unansweredChoiceGates.mjs`) |
  | `student-runtime-4` | 9 | 12 | typed answers the box refuses (`typedEntryRefusal.mjs`) |
  | `pass3-student-screens-2` | 21 | 25 | `blankSubmit.mjs`; My Math Path screens |
  | `polish-screens-2` | 31 | 11 | a marked My Math Path question (`pathMarkedChoiceJourneys.mjs`) |

  The plan names 75 browser jobs; the other 71 are left to CI. The known chance red (`newStudentViewSecureTest.mjs`) did not show.
- **2026-12-28 03:22 UTC. Rows 46 and 36 together on bare main `e621c17f0d0d`: the whole suite, once, at the lead's word. All green.** `BLANK-SUBMIT-INEQUALITY-REWRITE.on-28507a816` `95e9757c70fc`, then `PATH-BANK-REGRESSION-TOLERANCE.on-second-set` `f08f0574a3c7`; tree `19c6d70847f90588ae43cb23cd6b3f3c2d000a81`, ledger 0 in one step.
  - `npm run test:platform`: 24,934 tests, 24,932 pass, 0 fail, 2 skipped. The two need an emulator (`retroactiveAccommodationEmulator.test.mjs`) and pass there. `tests/tools`: 2,165, 0 fail, 0 skipped.
  - Emulator suites the CI plan names for `functions/shared/serverGrading/blankRules.mjs` in the full platform workflow: 39 asked, 39 ran, 39 exit 0, 2,031 tests, 0 fail, 0 skipped. Run one at a time in a network with loopback only.
  - No browser job. The CI file is not in this tree.
- **2026-12-28 01:43 UTC. Everything waiting, on main `e621c17f0d0d` (#1024 merged) and after the fourth set rejoined there (end tree `f80367512598`). No file changed, ledger 0 in one step from main on every tree.**

  | Patch | On main | After the fourth set |
  | --- | --- | --- |
  | `BLANK-SUBMIT-INEQUALITY-REWRITE` | `.on-28507a816` `95e9757c70fc`: `813061fc4bba` | `.after-fourth-set` `eadf7b724f84`: `47607d172418` |
  | `PATH-BANK-REGRESSION-TOLERANCE.on-second-set` `f08f0574a3c7` | `20a9d2f81a94` | `9976d0102261` |
  | `NUMBER-BOX-KEEPS-TYPED-WORDS-CI` | `f3568bda05f1`: `dc45dc01ec02` | `.after-fourth-set` `97b8fb2d3812`: `6c726c745c26` |
  | `COMPARE-ROBOTS-UNIT.on-28507a816` `8100db9699ef` (OWNER-GATED, N57) | `ab0a53b0d02b` | `7eea83991f0c` |
  | Regression, robots after it, and their join, in one | `a25a18bcfcb0` | `cf76a37b4f37` |
  | The first three in one | `80947e19e318` | `3beafa55dc0c` |

  - Own and near tests, once each, 0 fail, 0 skipped. The first three in one: 7,077 on main and 7,079 after the set, 597 files each. Regression, robots and join: 22 on each.
  - Not run: the whole unit suite and any browser job; the lead names the row first.
- **2026-12-26 23:31 UTC. Everything waiting, on the new main `7205e19b49f0` (#869 merged) and after the fourth set rejoined there (end tree `88e52fb3442d`). No file changed, ledger 0 in one step from main on every tree.** No patch adds a callable, trigger, server write or role-wide browser list.

  | Patch | On main | After the fourth set |
  | --- | --- | --- |
  | `BLANK-SUBMIT-INEQUALITY-REWRITE` | `.on-28507a816` `95e9757c70fc`: `4fc4bcf1a44d` | `.after-fourth-set` `eadf7b724f84`: `8d6fe149f480` |
  | `PATH-BANK-REGRESSION-TOLERANCE.on-second-set` `f08f0574a3c7` | `8aed7c4ee60f` | `d45395aa3637` |
  | `NUMBER-BOX-KEEPS-TYPED-WORDS-CI` | `f3568bda05f1`: `d9f3dbeefab8` | `.after-fourth-set` `97b8fb2d3812`: `4f2b7f76f249` |
  | `COMPARE-ROBOTS-UNIT.on-28507a816` `8100db9699ef` (OWNER-GATED, N57) | `6ac011eeffde` | `03f37829d32f` |
  | Regression, robots after it, and their join, in one | `9fe9d309f087` | `d6b83a12f395` |
  | The first two in one (main); the first three in one (after the set) | `5261937e2e4e` | `dc865535fcde` |

  - Tests, once each, 0 fail, 0 skipped. On main: the first two in one, 6,934 in 586 files; the CI file, 256; robots, its own 1; regression, robots and join, 22. After the set: the first three in one, 7,074 in 597 files; regression, robots and join, 22.
  - No browser job on either base: the lead calls them row by row.
- **2026-12-26 16:32 UTC. Audit two CONFIRMED both new cuts on `a03ea60b50c3`, same trees, ledger 0.**
  - `BLANK-SUBMIT-INEQUALITY-REWRITE.after-fourth-set` `eadf7b724f84`: **TAKE**; `blankSubmit.mjs` passes on the audit's run. The merge is the owner's yes.
  - `NUMBER-BOX-KEEPS-TYPED-WORDS-CI.after-fourth-set` `97b8fb2d3812`: **TAKE, with the integrator's word**; `numberBoxWords.mjs` passes on the audit's run.
- **2026-12-26 16:21 UTC. The walk-rows table corrected from the solver lane's look at `a03ea60b50c3`.** Row 397 is gone; 159 rows stay free. Row 75, which that lane called gone, is not: `QuestionEngine.jsx`, line 3905, shows the card after a last miss too. 28 free rows now say what that lane saw, ran or read. Row 286 is real there too, and already has a patch (`23-ROW-286-NO-GRAPH-PRAISED`). Nothing built.
- **2026-12-26 15:26 UTC. The runs on the new base are done, each once, all green. The fourth set's end tree is `a03ea60b50c3` now, so the trees after it are given again.**
  - Tests, inequality and regression patches together on main `f92c3c2183ee` (tree `942b0a7d2f40`): 6,932 tests in 586 files, 0 fail, 0 skipped.
  - Tests, the regression, robots and join files together on main (tree `3a2a5b68f435`): 22 tests, their own and the ledger's, 0 fail.
  - Browser, rig `308fa23a5`, the inequality patch after the fourth set (tree `11d124b37dcf`, on the set's earlier end tree `25d7b23ae8eb`): 3 jobs asked, 3 ran, 3 passed: `pass3-student-screens-2` (`blankSubmit.mjs` among its commands), `polish-screens`, `polish-screens-2`; 81 commands, every one exit 0, no outside address reached. No browser job has run on main without the set, nor for the bank patches or the CI file.
  - The set's end tree moved by one browser check, which none of these patches touches. Every file applies there unchanged, ledger 0 in one step:

  | Patch | After the fourth set, `a03ea60b50c3` |
  | --- | --- |
  | `BLANK-SUBMIT-INEQUALITY-REWRITE.after-fourth-set` `eadf7b724f84` | `29ed52de4762` |
  | `PATH-BANK-REGRESSION-TOLERANCE.on-second-set` `f08f0574a3c7` | `520f6806a4c5` |
  | `COMPARE-ROBOTS-UNIT.on-28507a816` `8100db9699ef` (OWNER-GATED, N57) | `00673ee49c3b` |
  | `NUMBER-BOX-KEEPS-TYPED-WORDS-CI.after-fourth-set` `97b8fb2d3812` | `c55c80e1df4f` |
  | Regression, robots after it, and their join, in one | `8cf53aa81407` |
- **2026-12-26 14:12 UTC. Everything waiting, on the new main `f92c3c2183ee`, and after the fourth set (`cb83a9a5b6`, end tree `25d7b23ae8eb`).** Ledger 0 in one step on every tree but the last row's second, not run. The tests and browser jobs are running; their results follow.

  | Patch | On main | After the fourth set |
  | --- | --- | --- |
  | `BLANK-SUBMIT-INEQUALITY-REWRITE.on-28507a816` `95e9757c70fc` | `73a636bfbb10` | clashes in one ledger record. **New cut** `.after-fourth-set` `eadf7b724f84`, tree `11d124b37dcf`: code, tests and note the same; the three record reasons now name Q522 |
  | `PATH-BANK-REGRESSION-TOLERANCE.on-second-set` `f08f0574a3c7` | `050598ecbb41` | same file, `2e007f4dc6ff` |
  | `COMPARE-ROBOTS-UNIT.on-28507a816` `8100db9699ef` (OWNER-GATED, N57) | `7b34aeff5981` | same file, `525ff429b736` |
  | `NUMBER-BOX-KEEPS-TYPED-WORDS-CI` `f3568bda05f1` (waits for the integrator) | `0bc4b90b7f15` | clashes in one list. **New cut** `.after-fourth-set` `97b8fb2d3812`, tree `ec028011fcf4`: the same lines |
  | The regression patch, robots after it, and their join, in one | `3a2a5b68f435` | same files, `aa96673392be` |
- **2026-12-25 23:51 UTC. The polish walk's open rows, corrected at the lead's word:** `answer-checker-survey-walk-rows.md`. N9 is built (`REFUSED-SAVES-SAID-PLAINLY` `649483290c32`, empty-states lane), 735 is built since (`b6df64592b0a`, student walk), 484 is cured on `main` by #901, 199 and 211 are built in part. 160 rows are free, 9 of them claimed since the survey; 118 say "check first" because another lane has an unmerged patch in the same file, each named at the foot of the page. Read only; nothing built.
- **2026-12-25 23:43 UTC: rows built twice. A correction first: my table called two withdrawn cures of row 108 "built".** Asked by the lanes lead; read only.
  - **Row 108: neither lands.** `live-room-not-in-a-lesson` and `cut-3-WORDING-B` were both withdrawn on 24 December. `LEFT-THE-LESSON` (`21897d53da5c`, polish fixes, row 406, audit nine: TAKE) is on `main` through #995. Both dead patches fail to apply on `07714767a9ef`, and they clash: each rewrites the same two lines of `liveCoaching.js`.
  - **Row 189: the same.** `QUESTION-BENCH-READS-SECTIONS` and `-SUBMIT-COUNTS` (demo evidence) were withdrawn for `QUESTION-BENCH-LESSONS` (student view screens), on `main` through #999.
  - **Row N95:** `1-TAB-IN-SIGHT` (new teacher view walk) stands; the Recovery lane's cut is withdrawn.
  - **No live pair is left** among the patches the table names, by a search for two lanes taking out the same lines.
  - **One patch owed a new cut:** `live-room-counts-answers` `2c532d826727` (rows 93 and 458) was to be cut again on `LEFT-THE-LESSON`, which is on `main` now.
- **2026-12-25 23:40 UTC: the polish walk's open rows, sorted.** Read only, asked by the lanes lead. [The table](answer-checker-survey-walk-rows.md): 271 rows say NOBODY. As corrected at 23:43 UTC, 8 are gone, 24 are built, 23 are built in part, 15 stand on files not in the base, 8 are on old screens, 28 are not simply free, and 165 are free as far as the search shows. No row marked embarrassing is truly free.
- **2026-12-25 23:29 UTC: READY: `BLANK-SUBMIT-INEQUALITY-REWRITE` `95e9757c70fc`. Audit two: TAKE, its condition met.** The merge is the owner's yes by number.
  - Browser, rig `308fa23a5`, on `a76f6c2ec6d0` with the patch (tree `64515304585bcdc74482e477871f1f0368c63551`; main now has the same base tree): 2 jobs asked, 2 ran, 2 passed. `pass3-student-screens-2` 21 commands, `blankSubmit.mjs` among them; `polish-screens` 60 steps. Every one exit 0, no outside address reached.
  - On #1015's head `1d0c8fcc1c88`, with the regression patch beside it (tree `0320958278fce77dfcd471e9190b3933f9c61767`): 4,159 tests in 324 files, 0 fail, 0 skipped.
  - Audit two also takes the records file `2c5251dd8e2c`: last, and only when both bank patches are in one pull request.
- **2026-12-25 22:55 UTC: audit two's words, and a records-only file for the two bank patches in one pull request.**
  - `BLANK-SUBMIT-INEQUALITY-REWRITE` `95e9757c70fc`: **TAKE once CI's browser job is green**; driven by the audit on 17 of the lessons' own questions. `COMPARE-ROBOTS-UNIT.after-regression` `2efc2991dd0f`: **TAKE on N57**.
  - `slice-patches/PATH-BANK-REGRESSION-ROBOTS-LEDGER-JOIN.on-1d0c8fcc1c88.patch`, `2c5251dd8e2c7ff6aa34776024fb0b18093fdf643eaa8c4b1fb9bdb1469f4073`: goes last, after the regression and then the robots patch, **only if both are in one pull request**. One ledger file. Tree with all three on `1d0c8fcc1c88`: `178f53dc841a2914a44304fbae2d5d64634670f2`; the ledger over the whole set in one step is 0; 20 near tests, 0 fail.
- **2026-12-25 22:53 UTC: the Work View side button: not built here, the fix exists. This lane's files on the new base `1d0c8fcc1c88`.**
  - `ONE-SUBMIT-IN-WORK-VIEW` `7f7c1913cb9e` (question screen lane, polish row 346) makes the same change. Measured on `1d0c8fcc1c88` with 20 made-up questions in the sealed browser: base alone, 18 of 20 side buttons open with nothing entered, and 13 say "Check …" on a press that uses a try. With that patch and this lane's inequality patch together (tree `9fbe3b8f86da679280c0502350688878785513dc`, ledger 0), 20 of 20 closed when blank with no try used, and 15 of 15 answered ones say "uses 1 of 3 tries" and use one. In the other 5 the script could not enter an answer. That patch also covers the polish line on "Check comparison". The probe: `answer-checker-survey-second-pass/side-list-twenty.js`, put in place of the end of `tests/browser/blankSubmit.mjs`.
  - **Trees on `1d0c8fcc1c88`, every sha256 unchanged, ledger 0:** `BLANK-SUBMIT-INEQUALITY-REWRITE` `95e9757c70fc`, `3c7886b3390f995d5289d162fb47011ffde837fd`; `PATH-BANK-REGRESSION-TOLERANCE.on-second-set` `f08f0574a3c7`, `0e66ecb091fecac74024d8f65e0848ce97e1730c`; `COMPARE-ROBOTS-UNIT.after-regression` `2efc2991dd0f` on top of it, `573f87e654bb6a4b250c577dd65c7a422dc90100` (OWNER-GATED, N57). No wider tests on this base yet.
- **2026-12-25 22:39 UTC: the blank survey's gaps closed, one new fault on main, and N87 looked at.** Asked by the lanes lead. Nothing built.
  - **Fault, on main `c87620a6588f` and on #1014:** in Work View the side list's button keeps the tool's own word ("Check parameters", "Check analysis") while the tool's button says "Submit — uses 1 of 3 tries", and pressing it uses a try. Tools: Transformations Lab, Sequence Explorer, Function Investigation 2, Constraint Builder, Step Algebra's rewrite. 66 lesson questions use the first two. With nothing entered, 18 of 20 made-up questions show that button open; no blank press used a try. Cause: `src/components/common/EnlargeableFigure.jsx` line 205 hands over the raw buttons. A four-line change cured all 20 in a scratch copy. Waits for the lead's word.
  - **The 12 openings that reported no work: no fault.** 9 bank mapping questions had been opened with the server's copy. Opened as a student gets them, all 267 bank openings of registered tools are refused blank. The other 3 are test scenes with nothing blank to send. Not covered: the bank's Function Investigation and Step Algebra, 123 openings.
  - **Work View pressed** on the patched tree, laptop, both student views: blank, no try, in the inverse lab and in one of the 19; an answer in the inverse lab from the side list, one try. A phone has no Work View.
  - **N87, "Question complete" half under the lesson strip: not seen** on the last question of a section, both student views, laptop and phone, 8 runs. On a laptop the page scrolls after Submit and the whole label is behind the pinned task card, with "Correct! This question is complete." in view below.
  - **The inequality patch on #1014's head now, `a76f6c2ec6d0`:** tree `64515304585bcdc74482e477871f1f0368c63551`, 2,584 tests, 0 fail, ledger 0. CI's browser jobs are running.
- **2026-12-25 22:14 UTC: "nothing entered is not a try", surveyed on `28507a816231`. One gap cured in an OFFERED patch, one reported.** Asked by the lanes lead.
  - **Patch, for the integrator to take or redo:** `slice-patches/BLANK-SUBMIT-INEQUALITY-REWRITE.on-28507a816.patch`, `95e9757c70fca1de217804c639f4e099caa08464b232e468c72c20e88db69127`, tree `05f380424b0b9b692c6fd680bae7a0909c07af91`. 19 lesson questions about graphing inequalities ask for a rewrite first, so the work opens holding the printed inequality and was read as an answer. Submit with nothing entered was marked wrong and used a try. It carries out Q522 (answered yes).
  - Tests: 2,584 in the files that name the rule or the workspace, 0 fail; its own file 15 of 15, and 3 of them red without the change; ledger 0; lint 0. In the sealed browser four of the 19 were pressed: before, a try each; after, Submit is closed and nothing is recorded. The repository's own browser job was not run as it stands.
  - **Not cured, waits for the lead:** in a typed math box "/" leaves an empty fraction, which Submit takes and marks wrong. An empty pair of brackets does the same. The student needs a sentence, so the words are the owner's.
  - **No question affected:** a Step Algebra rewrite whose printed equation is already right cannot be submitted untouched, though the server would mark it right. No lesson or bank question uses that mode.
  - **Looked at:** 1,155 tool openings (141 test scenes, 747 lesson, 267 bank), 12 of which report no work as they open; 2,622 typed and 894 choice boxes with only that box filled; 3,224 bank questions with fields. No key, and none of 0, -3, "no solution", the empty set and the like, was read as blank. The Work View Submit was read in the code, not pressed. Scripts: `answer-checker-survey-second-pass/blank-*.mjs`.
- **2026-12-25 22:14 UTC: the one-box cure (N57) cut again to go after the regression patch.** `slice-patches/COMPARE-ROBOTS-UNIT.after-regression-on-28507a816.patch`, `2efc2991dd0f197cdcb2792fa5f09e17d7374ec99f41109500b9af8072925d1f`: `28507a816231`, then `PATH-BANK-REGRESSION-TOLERANCE.on-second-set.patch`, then this; tree `4946ec88ce99e70305d05861d2994eef91ed9e20`. Same words, same test; only the release records differ. 1,581 tests, 0 fail. The ledger is 0 on its parent; over both patches in one step the release file needs two rows written again (`--write-pending --prune`). Still OWNER-GATED.
- **2026-12-25 21:39 UTC: the one-box cure is cut and OFFERED. OWNER-GATED: N57. The files are the integrator's: take it or redo it.** `slice-patches/COMPARE-ROBOTS-UNIT.on-28507a816.patch`, `8100db9699ef7ec79cade3bdb7d1a2aa23e759ced8284084d8d5deb48e47a155`, base #1014's head `28507a816231`, tree `a0f44fa506cafb412780ec3462c89657f9588c92`.
  - One label of `mm_gen_8_8_4B_compare-graph-and-words`: "Feet more each second" becomes "Feet more each second (feet)". The unit is written in the label, as the bank's money boxes write "(dollars)", and not in a `unit` field, which no question of grade 8 uses. What a student reads is what N57 says.
  - New test, 40 versions: 3, "3 feet" and "3 ft" right; "3 meters", "3 seconds", 4, "4 feet", "feet" and an empty box wrong. Red without the change, at "3 feet".
  - Ledger 0; order test and the test files that read the banks: 1,588 tests, 0 fail; lint, release check and family versions exit 0. `familyVersion` stays 1: the question is new in the same release. No browser job was run.
  - It rebuilds the bank's release identity, as the regression patch does: whichever lands second is cut again.
- **2026-12-25 21:39 UTC: the tools of the two own lessons, pressed. No fault.** Script `answer-checker-survey-second-pass/tools.mjs`.
  - **24 polynomial tools** (8 long division, 7 synthetic, 4 add or subtract, 5 area models): each worked step by step by my own arithmetic and handed in as the tool hands it in, in three writings, long division also with every term brought down at once. All taken. Then one box wrong at a time, or the answer without its work: 1,128 pressed in all. No wrong step is taken, and one wrong box costs its own part only. The number box for r takes 0.5001 for 1/2: the tool's written tolerance is 0.01.
  - **The two card sorts,** 9 cards each: my own sort is right in both; with one card in a wrong group or left out, 63 of 63 are refused.

- **2026-12-25 21:27 UTC: second pass over what is new on #1014's head `28507a816231`. No wrong answer is taken. One small thing refuses a right answer.** Reading only; no file of the product changed. The scripts are in `answer-checker-survey-second-pass/`.
  - **The 25 grade 6 to 8 questions of `a3fc7631e`:** 296,270 answers on 10,632 versions; every version of 17 of them, about 500 each of the other 8. Each answer worked out from what the student is sent; the money questions in exact fractions.
    - **Refused, and right:** `mm_gen_8_8_4B_compare-graph-and-words` asks "How many more feet does it move each second?" and refuses "3 feet" and "3 ft"; "3" is right. Its label, "Feet more each second", does not show the unit in a way the marking reads. With `unit: "feet"` on the box both are taken, and "3 meters" and "4 feet" are still refused. The box would then read "Feet more each second (feet)": new words, so the owner's.
    - The marking also refuses "112 ÷ n = 8" sent with a ÷ sign and takes the fraction. The answer box turns ÷ into a fraction as it is typed, so I do not count it.
    - As the prompts ask: "in order" equations are not taken once solved or rearranged; interest rounded every year is a cent or more off in 520 of 990 versions, and is refused. The prompt says to round only the last answer.
  - **The two own lessons:** 65 questions. Every key is right by my own work, the 24 polynomial tool answers and the two sorts too. 1,379 answers pressed in the answer boxes: no wrong or unfinished one is taken. One right writing is refused: `120t^(-1)` for `120/t`, in `polydiv-pr-11`. Not pressed: the tools and the two sorts themselves.
  - **The endless-decimal mend (Q556)** is not on #1014. Read on `claude/pr-third-set-next` at `449684382`: 20,000 made-up inequalities and absolute values, ends in exact fractions, all "checked" with my answer; 2,000 true number line keys all "checked"; 8,759 false keys (rounded, moved by 1, the end open for closed, turned round) none; 2,000 whose words ask another question, none. On #1014's head, without it, 3,584 of 6,000 are turned away.

- **2026-12-25 21:16 UTC: READY: regression (O10).** `slice-patches/PATH-BANK-REGRESSION-TOLERANCE.on-second-set.patch`, `f08f0574a3c7b8bcd5bb09c1d3074eff9acd797f3a4af78f394b53f3eeb746c2`. The owner's yes to the change: O10, 25 December, 16:22. **Its merge question is still to be asked.** Audit two: CONFIRMED, TAKE once the run is green. It is.
  - **On #1014's head `28507a81623173748716a248d06902c7a150eeb3`** it applies unchanged: tree `af262df020de320e6783d688cda5009d30a5e722`, ledger in one step 0, order test 14 of 14, and the 134 test files that read the bank: 1,762 tests, 0 fail.
  - **The run** was on `92c7fee40ce2`, tree `4315e3f118bc`: browser 4 jobs asked for, 4 ran, 4 pass, 71 commands, rig `308fa23a5`, no alarm (`polish-screens`, `secured-tool-browser-contract`, `student-teaching`, `every-question-renders`); tools 2,165, 0 fail; 16 plain checks and lint exit 0.
  - First load, against `28507a816231`: sign-in 0, student Home +3, teacher Home -5 bytes. The two builds differ by #1014's newest commits too.
  - **At the release:** data only: `npm run deploy:path-admin`, then "Publish certified course Path release". Questions already given keep their old settings. No server function, rule or index.
  - `CHOICE-BOX-COUNTS.on-second-set.patch` is **withdrawn**: the integrator made the same change in #1014 (`1b6a5121d`), 88 and 104.
  - **The lane's list is empty,** but for the typed-words CI file, which needs the integrator's word.

- **2026-12-25 20:11 UTC: audit two CONFIRMED regression `f08f0574…`, TAKE once its run is green. And a tests-only cure for a red in the second set.**
  - `tests/platform/choiceBoxKeysAreOptions.test.mjs` came with the secure Test pair and pins how many choice boxes each bank holds. It is red on `92c7fee40ce2` without any patch of mine: the set's new grade 6 and grade 8 questions bring eight more boxes.
  - **The cure:** `slice-patches/CHOICE-BOX-COUNTS.on-second-set.patch`, `1538e344a162370e00fd43a379e3cfb7e20fbb316259599e6e1fae3e10e956cd`, tree `aade9c09eedda32d115c6581d2640808e6cab7b1`. Two numbers: grade 6 from 85 to 88, grade 8 from 99 to 104. Still exact. 3 of 3 pass, ledger 0.
  - **Why the new numbers are right:** no box is gone and these eight are new: `6_7A_equivalent-expression-value`, `6_7A_prime-factors-only`, `6_7A_power-is-not-times`, `8_3C_write-image-x`, `8_3C_context-vertex`, `8_4B_slope-means-rate`, `8_4B_compare-graph-and-words`, `8_12D_which-account-wins`. The test presses every option of each before it counts, and finds one right option in every box.
  - Regression's run on the second set: 1,762 tests of the files that read the bank, 1 red, this one.
  - `answerKeyAnswersEveryQuestion.test.mjs` is red on the set too. It is not this lane's.

- **2026-12-25 20:02 UTC: the new base is the integrator's second joined set,** `92c7fee40ce24baabbc5dcf44386c213a37c425c`, tree `4332f4695177`. #1013 is merged.
  - **In it, checked by taking each out again:** set E, all five files, and the secure Test pair, whole. **Delivered: similar-problem, labels, Live Challenge, the secure Test pair. Typed words is on main.**
  - **Regression (O10) is cut again;** only the bank's release identity clashed. `slice-patches/PATH-BANK-REGRESSION-TOLERANCE.on-second-set.patch`, `f08f0574a3c7b8bcd5bb09c1d3074eff9acd797f3a4af78f394b53f3eeb746c2`, tree `4315e3f118bca173185d9f1a2cff78ef86885020`. Ledger in one step 0, so it needs no join file; the two older cuts and both joins are not to be used. The settings lines are the ones audit two took. Order test and near tests 55 of 55.
  - Its run on set E's tree was stopped by me when the base moved: 1,341 tests of the files that read the bank 0 fail, plain checks clean, `secured-tool-browser-contract` passed; `polish-screens` was not finished. The run starts again on the new tree.
  - **The typed-words CI file is still in no base:** no CI job runs `tests/browser/numberBoxWords.mjs`. `NUMBER-BOX-KEEPS-TYPED-WORDS-CI.patch`, `f3568bda…`, applies here unchanged.

- **2026-12-25 19:46 UTC: SET E IS READY (Q544).** `slice-patches/set-e/`, five files. Audit two: TAKE as a whole (18:43), once the counts are in. They are.
  - **Base: #1013's head has moved to `6a770f227557ea267ca523c3c31ac6e0cc39773e`,** tree `cb866d289f51`: one line of one test file. The five files apply unchanged: end tree `91623ab092aeea0a1351f63ed927efb79754015f`, ledger in one step 0. What ran below ran on the head before it, end tree `1375e8140c48`, unless said.
  - Near tests, 446 files: 4,275, 0 fail. Tools 2,161, 0 fail; 16 plain checks and lint exit 0.
  - Browser: 6 jobs asked for, 6 ran, 6 pass, 71 commands, rig `308fa23a5`, no alarm: `polish-screens`, `student-teaching`, `every-question-renders`, `step-algebra-operand`, `live-challenge-option-b/browser`, `pass3-live-challenge-shell`.
  - Emulator suites: 11 asked for, 11 ran, 1,043 tests. Ten clean. `my-path-journey` was red, 16 of 53, **on the base alone too, the same 16**, and CI was red there: a test still used the old administrator address. The moved head cures it; set E on it: 53 of 53.
  - First load against the base: sign-in 137,446 to 137,447 bytes, student Home 666,432 to 666,457, teacher Home 783,427 to 783,474; CI's own check exit 0.
  - Tests lost: none. No rules, no index. The release steps are in the set's README.

- **2026-12-25 19:46 UTC: how the secure Test pair's changed questions reach a Test** (asked for set A).
  - **At the next deploy of the server functions, and in no other way.** The two question families are in a file bundled with the functions. No script writes them to the database, and there is nothing to seed. The script that builds the file writes only the file.
  - **The database comes first.** For each question the server looks in the Tests' own collection, then in the practice bank, then in the bundled file. Where the live database holds a copy, that copy goes on being used, with the old key, until it is replaced. Nobody here has read live data; the read-only check for the owner is in the note of the factor-box patch.
  - **A question already given to a student keeps the key it was given with.** A student part way through a Test gets each next question as they reach it, so one drawn after the deploy has the new key.
  - **Marks already given do not change,** and nothing stored is written by the deploy.
  - **The hold on the two published Tests stays,** Q274: all 32 questions are still held, and so is every old version of the two that changed, 192 of 192. Only the key and the accepted spellings differ, not a number.
  - **Not to be done at the release:** no import of the bundled file or of an old copy, no edit of these questions by hand in the database, no marking again. **One point about the order of the release is with the lanes lead, by message.**

- **2026-12-25 18:34 UTC: regression (O10) is cut on set E's end tree,** `1375e8140c48`. The cut on `bbd2fce5a9fd`, `535ffcd6…`, is not to be used on this base.
  - `slice-patches/PATH-BANK-REGRESSION-TOLERANCE.on-set-e.patch`, `96072995fd575cb27d236c19d86b44bb3c8d5d0926a35886020135a9eac3e5e7`, tree `de75536b477413dca43de255b492cccd6c2dfd71`, ledger from set E 0. The settings lines are those audit two took; the release identity is rebuilt. No row of the base's or of set E's is lost.
  - Only if it shares a pull request with set E, add last: `slice-patches/PATH-BANK-REGRESSION-LEDGER-JOIN.with-set-e.patch`, `ce020079230cb5790af4c1fa5e69f48d3636708d14d8ac79eeaa723c1cb7063c`, tree `648a2abff21d0fe3f6617b4e147b9507e8ad7f9e`, ledger 0 in one step from the base.
  - Order test and near tests 80 of 80. Its run starts when set E's browser jobs end. It needs its own merge question to the owner: Q544 does not name it.

- **2026-12-25 18:29 UTC: set E (rows 14 and 17) is joined; its runs are under way.** Base: the head of pull request #1013, commit `3ddc815015ae15e78e2d525cc786ba8148faa0cb`, tree `5093e28206047e2742d3009e7e3ef227715c7182`. End tree: `1375e8140c4853663d3818f6e05fa6ba7c011545`. The owner's merge question: Q544, yes. Five files under `slice-patches/set-e/`, with a README. No line of code, bank or test changed in the joining. Ledger 0 in one step; no test lost. My brief lets me push to this branch only, so the series is here as files and not on `claude/lanes-set-e`.
  - Under way on the end tree: 446 platform and tool test files (all that change, all that name a changed file, all that scan the source), the tool job and plain checks, first load, 11 emulator suites, 6 browser jobs with `polish-screens`.
  - **Regression (O10) is not in set E and not in Q544.** On the old base, tree `6a07e8f1c1cb`: 1,342 tests of the files that read the bank, 0 fail; tools 2,063; plain checks clean; `polish-screens` and `secured-tool-browser-contract` pass. Its last two browser jobs were stopped by my time limit and are not run: that base is dead. It has to be cut again on set E.

- **2026-12-25 17:41 UTC: READY ON MAIN: similar-problem, labels and Live Challenge, after the secure Test pair, in this order.** Each has the owner's yes and audit two's TAKE on tree `5749415b0323` (16:28). All in `slice-patches/`.

    | | File | sha256 | Owner | Tree on main `ec2d0ec5700a`, each on the rows above |
    | --- | --- | --- | --- | --- |
    | 1 | the secure Test pair (entry below) | `ddd53469…`, `619a18da…` | Q152, Q204 | `726d9a2f6a9e6320d4eefe3e4139a84d37486a04` |
    | 2 | `SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION.on-8397800f1.patch` | `5b9519c8546ea30894a4714b531e3d33bc77bdef2371b8c329c884f7c7c050a5` | O37 | `f30ed78dc403dbd38edf0e9a140df32e7fd3b04e` |
    | 3 | `PATH-BANK-DOMAIN-RANGE-LABELS-NAME-THE-LETTER.on-8397800f1.patch` | `cbe85810d6482a53dac92e859d6ecc813084c2630a0455f13950c8cba44e9d30` | O43 | `11c3682d87915a0dd8aa846b677c1837d1552add` |
    | 4 | `LIVE-CHALLENGE-LEVEL-NOT-ASKED.on-8397800f1.patch`; needs row 3 | `9a361e8b0cd458e4e39d364dfa3fb2602f3d6ea74093521f5f1867a0e00a4d25` | O53 | `1a116c06e7a7060a26145de8573983bd8bff37a8` |

  - **The run,** on the four rows together on main `bbd2fce5a9fd`, tree `5749415b0323d4cfc6a96acab39d273edcb74f1c`: 7 browser jobs asked for, 7 ran, 7 pass, 68 commands, rig `308fa23a5`, no alarm (`polish-screens`, `student-teaching`, `every-question-renders`, `live-challenge-option-b/browser`, `pass3-live-challenge-shell`, `pass3-test-cycle-rich-tools`, `pass3-test-cycle-lifecycle`). Emulator suites: `challenge-finish` 759, `live-challenge-launch` 11, `secure-exam-auto-finalize` 11, 0 fail. Tools 2,063 pass; 16 plain checks and lint exit 0.
  - **Main has moved once since, to `ec2d0ec5700a` (#1006), 5 files, none of mine.** On it: ledger over all four rows in one step 0, `switchLedger.test.mjs` and near tests 89 of 89. The browser jobs did not run again. That main's CI is queued.
  - **At the release:** row 3 changes the bank, so `npm run deploy:path-admin` and then "Publish certified course Path release". Row 4 changes server functions: no round and no dry run may be open at the deploy.
  - **Regression (O10): not ready yet.** Audit two TAKE on `535ffcd6…` and on its join `34180721…` (16:37). On `ec2d0ec5700a`, after the four rows: ledger from its parent 0; with the join, over everything in one step 0, tree `314ccf55092f7064e677b7700821a0f8782bb599`. Its run is under way.

- **2026-12-25 16:27 UTC: O10 is answered, yes (16:22, the lanes lead's board), and the regression patch is cut again.** The old cut, `05090919…`, is not to be taken.
  - `slice-patches/PATH-BANK-REGRESSION-TOLERANCE.on-bbd2fce5a.patch`, `535ffcd671907fe7b6347dae0dfc7cde594a5b9af1793a5cc9c46d5169c622be`. It goes after similar-problem and the labels. On those two alone: tree `7f2948beefeb`, ledger from its parent 0.
  - **What differs from the old cut:** its four bank records are box (a), with O10; one paragraph and one table heading of its note, which said the patch closes a gap, are put right; the release identity is rebuilt. Every setting is the audited one.
  - **If it goes in one pull request with the labels,** add `slice-patches/PATH-BANK-REGRESSION-LEDGER-JOIN.with-labels-on-bbd2fce5a.patch`, `34180721fdf14729412f8fa81a9a37960aabccd99f052d2c3e60dc1df9c7c216`, last. Records only: the bank's release identity changes twice, and one step shows it once. Ledger from main over the whole set 0, tree with the pair and Live Challenge `6a07e8f1c1cb85dfb4bec6a7bce66dda7647ffe5`. **In separate pull requests, leave the join out.**
  - Order test and near tests 94 of 94. Still to come: audit two's word, and its run (the tests that read the bank, plain checks, four browser jobs), which waits for the run under way.

- **2026-12-25 16:15 UTC: READY ON MAIN: the secure Test pair, in one pull request.** Base main `bbd2fce5a9fd5a16d15ecfcb3fb7b024e7cf42f9` (its own CI is queued). End tree `3d30855edb6726222feb9dd4fe64f223f7aba38f`.
  - `slice-patches/SECURE-TEST-FACTORED-FORM-ACCEPTED.patch` `ddd53469213270466bf09906bbabb8481cb795f3d6fb38364f12f5f6654f0a63`, then `slice-patches/SECURE-TEST-FACTOR-BOX-KEY.after-959.patch` `619a18daa34b6c5bdb8dc1a159d4c050ac4fd81ba1dfef1060f20a301752355f`. Both unchanged.
  - The owner's yes: Q152 and Q204. Audit two: CONFIRMED, TAKE for both on this base (15:57), once these jobs are green. They are.
  - Browser, rig `308fa23a5`, 3 jobs asked for, 3 ran, 3 pass, 56 commands, no alarm: `student-teacher-journeys/polish-screens`, `pass3-test-cycle-rich-tools`, `pass3-test-cycle-lifecycle`.
  - Ledger from main over both in one step 0; `switchLedger.test.mjs` 14 of 14; own tests 26 of 26; tools 2,063 pass; 16 plain checks and lint exit 0. The full platform suite last ran on the pair on main `df50a21a8c9c`; no line of it has changed since. Data only: no server function, rule or index.

- **2026-12-25 16:12 UTC: the owner's answers of 25 December, given in the lanes lead's chat and written on its board.** Labels O43, yes (16:00). Live Challenge O53, yes (16:02). Similar-problem O37, yes (16:02). O10 is not answered. The yes to merge is still asked by number. **Entries below that say these three wait for his yes are overtaken.**
  - All apply unchanged on `bbd2fce5a9fd`: similar-problem `5b9519c8…`, tree `2cbc8a0b3680`; labels `cbe85810…`, tree `e016432ba183`; Live Challenge `9a361e8b…` on the labels, tree `e39f44be84ac`. End tree of the pair and these three, in that order: `5749415b0323d4cfc6a96acab39d273edcb74f1c`, ledger in one step 0, 89 of 89 near tests. Its final run is under way, and audit two is asked for its word on this base.
  - Typed words is on main with set A. Its CI file, `f3568bda…`, is not, and still applies; no CI job runs `numberBoxWords.mjs`.

- **2026-12-24 15:08 UTC: the cheap check on the firm base, and a correction: typed words HAS the owner's yes.** Base: commit `0ebb7031917e`, tree `62ee00308b54` (main `0949942742b6` with polish set A).
  - **Correction.** This page and the README have said since 23 December that typed words waits for the owner. It does not. It is row 335 in polish group 8, which he accepted on 23 December at about 05:25 UTC ("Yes to polish 1-5 and 7-9"). The row named this exact file, `6c08c163a3b5`, and said that it narrows his 18 December decision. I read the decisions page for my patches' names and not the polish page it points to.
  - **Typed words is already in the firm base,** file for file: 12 of its 12 files. No cut is needed. Its record reasons there still say "Waits for the owner"; they claim less than the page.
  - **Its CI file is not in the base,** so no CI job there runs `tests/browser/numberBoxWords.mjs`. `NUMBER-BOX-KEEPS-TYPED-WORDS-CI.patch`, `f3568bda…`, applies alone with the same sha256. It is the integrator's to take.
  - Same sha256, ledger 0, `switchLedger.test.mjs` 14 of 14 and own platform tests green on each; none shares a file with the base's changes:

    | Set | Tree on `0ebb7031917e` |
    | --- | --- |
    | secure Test pair (ready) | `13ea4b6112ad` |
    | similar-problem | `f881bfc40954` |
    | labels | `bbc2130df9d2` |
    | labels, Live Challenge | `febbf0b0915d` |
    | similar-problem, regression (do not take) | `1290aec9ef16` |
    | the typed-words CI file | `f918ed56e161` |
    | all but regression, together | `a6ce38dea39e` |

  - None of the others is in the base. For similar-problem, labels, Live Challenge and regression I searched the decisions page and the polish pages by name, row and hash, and found no yes. They wait for the owner. The lane is at rest again.

- **2026-12-24 14:48 UTC: this lane is at rest, by the owner's direction of 24 December and the priority list.** Nothing is running, nothing is being built, and nothing new is claimed. Every patch is built, tested and audited; each waits for a yes or a merge. No new cut before the firm base (main after polish set A, tree `62ee00308b54`), unless the lead asks for a patch by name.
  - **Which screens:** none of my patches is for a screen only the old view has. All work on parts both views use: the answer boxes, the question banks, the server's marking and draw.

    | Patch | Priority line | State |
    | --- | --- | --- |
    | secure Test pair | 3, wrong marking: right answers refused | ready, Q152 and Q204 |
    | typed words (polish walk row 335) | 3, wrong marking: 20 right answers refused; and 2, what is seen while typing | owner's yes |
    | labels | 3: the phone keypad lacks two letters the answer needs | owner's yes |
    | regression (do not take as cut) | 3, wrong marking | owner's yes, a new cut after the labels |
    | Live Challenge | not named on the list | owner's yes, after the labels |
    | similar-problem | none by itself; regression is built on it | owner's yes, with regression |

  - **Two will need their record files joined** if these pull requests land first; the code fits beside both. Typed words with #970 (`MathInput.jsx.json`); similar-problem with #972 (`dataAndModels.js.json`). Neither does the same work as mine.
  - The typed-words CI file changes `scripts/lib/ciAreas.mjs`, as #950, #962 and #989 do, and the student browser workflow, as #989 does. Not tried together.
  - The two set rows in my polish notes are the walk's rows 533 and 534, and are #970's. I leave them.

- **2026-12-24 14:46 UTC: the Live Challenge full run is clean, and main moved to `0949942742b6` (#990 to #993) with nothing to cut again.**
  - **The run:** cut `76329432…` on the labels `d62fd23b…` on main `8397800f19fe` (green on its own CI, run 51591620183), tree `8113bd02f4f7bd63201e6dc44d073a75d630fb68`. Platform suite 23,045 tests, 0 fail, 2 skipped; tools 2,051 pass; 16 plain checks and lint exit 0; all 38 emulator suites, 1,828 tests, 0 fail; browser 2 of 2 jobs asked for, 4 commands, rig `ea9fbd901`, no alarm. First load against that main: +7, +6 and +1 bytes, inside the build's own check.
  - **It stands for the cut to take, `9a361e8b…`** on the labels `cbe85810…`: only record reasons and notes differ. Audit two CONFIRMED `9a361e8b…`. It waits for the owner's yes by number, for the labels first, and for no round or dry run to be open at the deploy.
  - **On main `0949942742b6`,** whose CI is pending: every set applies with the same sha256, ledger 0, `switchLedger.test.mjs` 14 of 14, own platform tests green, and none touches a file that changed.

    | Set | Tree on `0949942742b6` |
    | --- | --- |
    | secure Test pair (ready) | `9d1a4a690329` |
    | similar-problem | `5ae05b8b9da7` |
    | labels | `41a13fe03da0` |
    | labels, Live Challenge | `41243a407f4e` |
    | similar-problem, regression (do not take) | `5609df36f52c` |
    | typed words; with its CI file | `c656ce82fa6b`; `b06489a36fd3` |
    | all but regression, together | `6fd2ebbc528a` |

  - No run of mine is under way or owed, but regression's after its new cut.

- **2026-12-24 13:56 UTC: Live Challenge cut once more, records and note only.** `LIVE-CHALLENGE-LEVEL-NOT-ASKED.on-8397800f1.patch` is now `9a361e8b0cd458e4e39d364dfa3fb2602f3d6ea74093521f5f1867a0e00a4d25`, on the labels `cbe85810…` on main `8397800f19fe`, tree `9e4afbfc10b350bb9656d21a861803c3178319be`. **Do not use `fe2eabe9…`.**
  - Seven box (d) records said "A fix (the integrator, 2026-12-22)". The integrator's page asks for the cut and says each merge is asked by number, so they now say: waits for the owner's yes by number; the integrator asked for the cut. A paragraph of the note says the same.
  - Ledger 0, `switchLedger.test.mjs` 14 of 14, tools 2,051 pass, 16 plain checks and lint exit 0. No code, bank or test line differs from the tree under its full run, `8113bd02f4f7`.
  - Tried again after: every set as in the entry below, and all together, tree `706a73731daa`. All clean.
  - **Audit two CONFIRMED labels `cbe85810…` and similar-problem `5b9519c8…`.** Both wait for the owner's yes by number.
  - The secure Test pair is left as it is, at the lead's ruling: the owner has said yes, and its records claim less than that.

- **2026-12-24 13:42 UTC: labels and similar-problem cut again, at the lead's ruling, records and notes only.** Their records now begin "WAITS FOR THE OWNER'S YES BY NUMBER", and say the lead asked for the build, which approves nothing. Both go to audit two. No code, bank or test line differs, so their runs stand.

    | Set, on main `8397800f19fe` | sha256 of the new cut | Tree |
    | --- | --- | --- |
    | labels, `PATH-BANK-DOMAIN-RANGE-LABELS-NAME-THE-LETTER.on-8397800f1.patch` | `cbe85810d6482a53dac92e859d6ecc813084c2630a0455f13950c8cba44e9d30` | `a8e8a6dccb073ff263727193e38f3b894be61105` |
    | similar-problem, `SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION.on-8397800f1.patch` | `5b9519c8546ea30894a4714b531e3d33bc77bdef2371b8c329c884f7c7c050a5` | `e039bfdb57e6c40657258076dfc74e28e4664f63` |
    | labels, then Live Challenge `fe2eabe9…` | unchanged | `480cb3d631976cc0e0ec1e99bea678adaf4197b5` |
    | secure Test pair | unchanged | `ecc36608f70033e8f7ec198470b62e521a0453a7` |
    | typed words with its CI file | unchanged | `721a404dbc62ecc890f014fde46afcef90f4fb77` |
    | all of these together | | `d1d5aefc61b0ab90c139c653374c8550d9d420f7` |

  - Each: ledger 0, `switchLedger.test.mjs` 14 of 14, own platform tests green. The regression patch still applies on the new similar-problem, and stays "do not take".
  - **Do not use** `d62fd23b…` (labels) and `11dff8c7…` (similar-problem) any more.

- **2026-12-24 13:38 UTC: audit two CONFIRMED Live Challenge `fe2eabe9…`,** tree `404588e094ed`. It waits for the owner's yes by number and for its full run, which is under way.

- **2026-12-24 13:37 UTC: every ledger reason in my patches checked against the owner's decisions page.**
  - 39 patch files, 963 added record rows. 582 rows (69 different reasons) name the owner or a decision. **One reason claimed a yes that is not there:** the Live Challenge one, 8 rows in its four older files. The new cut is right. The numbers the others name (Q30a to Q30e, Q51, Q52, Q53, Q154) are all accepted on the page; one more, carried from main in an old file, cites his yes of 19 December 2026, and the page has it; the rest say they need his word.
  - **Do not use** any older Live Challenge file, nor `a5fe6f5c…` or `76329432…`. The one to take is `fe2eabe9…`.
  - Plain checks on the new cut, tree `404588e094ed`: tools 2,051 pass, 0 fail; 16 plain checks and lint exit 0.
  - **The regression patch's box is wrong.** It is boxed (d), a fix. It marks more strictly and waits for the owner, so it is box (a), as the form rules were. Its next cut, which it needs once the labels land, puts that right, with the one sentence of its note. **Do not take the present cut `05090919…`.**

- **2026-12-24 13:29 UTC: Live Challenge, audit two: TAKE WITH ONE CHANGE, in the records only. Made.** Two reasons in the record file of `pathQuestionGeneration.mjs` said the owner had said yes by number. **He has not:** the decisions page has no such yes, and the patch's own note says it waits for one. The mistake was mine, and it was in every cut before. They now say it waits for his yes by number.
  - The file is now `fe2eabe9d3e4797838c336f80382daf1d936abb5fd1d1de6007c0a8cd1a802dd`, on the labels on main `8397800f19fe`, tree `404588e094edc822c06737c40a2caf8f3b933282`. It replaces `76329432…`. Ledger 0, `switchLedger.test.mjs` 14 of 14. Two lines differ, no code and no test.
  - The full run under way is on tree `8113bd02f4f7`, the cut before. Audit two says it can stand, as only two reasons differ.
  - My other current patches make no such claim; each was searched.

- **2026-12-24 13:16 UTC: audit two's word on typed words `6c08c163…` is in, by the lead: the change is in, TAKE once the owner says yes.** No ruling on its CI file, which is the integrator's. The new Live Challenge cut `76329432…` is sent to audit two with its tree.

- **2026-12-24 13:15 UTC: main moved to `8397800f19fe` (#988). Live Challenge is cut again; every other set applies with the same sha256.** That main's CI has started and is not green yet.

    | Set | Tree on `8397800f19fe` |
    | --- | --- |
    | secure Test pair (ready) | `ecc36608f700` |
    | similar-problem | `b0ff022010e2` |
    | labels | `ff727334000f` |
    | labels, **Live Challenge, new cut** | `8113bd02f4f7` |
    | similar-problem, regression | `75079927626d` |
    | typed words; with its CI file | `146eede89e7a`; `721a404dbc62` |

  - Each: ledger 0, `switchLedger.test.mjs` 14 of 14, own platform tests green.
  - **The new cut:** `LIVE-CHALLENGE-LEVEL-NOT-ASKED.on-8397800f1.patch`, `763294321b3fd63c5637b5e6aa75f2a9df0bb136e2c8445c6d37844573abb012`, on the labels. #988 added rows beside this patch's in two record files. All of main's rows are kept, and the patch's 6 and 1 added. **Every added and removed line is the one in `a5fe6f5c…`.** #988 adds no new caller that draws a question, so the patch means what it did. It goes to audit two.
  - #988 changes two files this patch changes, `liveChallengeFunctions.js` and `testCycleFunctions.js`, in other functions. So its full run goes once more, on this main: suite, plain checks, 38 emulator suites and two browser jobs. Under way. No other set touches a file #988 changed, so none runs again.

- **2026-12-24 12:07 UTC: typed words with its CI file is clean, alone, on main `96734c77e0d3`** (green), tree `d92e1ce013bd17db951f88c09289b10bb1738760`. `6c08c163a3b5c33b63c24c4523f30a2662f242cf943669ae5c8dfbd47442146a`, then `f3568bda05f1c1ea4698036aee6468900681baed9514fa89fbe73830188a28ea`.
  - The suite, plain checks and first load are in the entry below. Browser: 7 of 7 jobs, 73 commands, none red, rig `ea9fbd901`, no alarm; `numberBoxWords.mjs`, the secure Test screens and the calculator keypad are among them. My run's time limit stopped the last job once; it was run again whole.
  - No server function, rule or index changes, so no emulator suite is owed.
  - **It waits for:** the owner's yes; the audit's word on `6c08c163…` (its verdict was "take with one change"; the change is made, and I have no record that the audit read it); the integrator's word on the CI file, which is his.
  - Main is `45f9341d7e24`, green (the lead read its run, 51573339698). **No run of mine is under way or owed,** but regression's, after its new cut.

- **2026-12-24 11:19 UTC: main moved to `45f9341d7e24` (#954). Every set applies with the same sha256; nothing is cut again.** None touches a file #954 changed. Ledger 0, `switchLedger.test.mjs` 14 of 14 and own platform tests green on each. That main's CI is queued; `96734c77e0d3` is green (the lead read its run, 51557320966).

    | Set | Tree on `45f9341d7e24` |
    | --- | --- |
    | secure Test pair (ready) | `d6dbecba0719` |
    | similar-problem | `b8751f816657` |
    | labels | `bac464ebd516` |
    | labels, Live Challenge | `30ab1954cfcb` |
    | similar-problem, regression | `88d0d51e01af` |
    | typed words; with its CI file | `23bb58b53883`; `61c9fbbebb9f` |

  - **Typed words with its CI file,** alone on main `96734c77e0d3`, tree `d92e1ce013bd17db951f88c09289b10bb1738760`: platform suite 22,901 tests, 0 fail, 2 skipped; tools 2,035 pass; 16 plain checks and lint exit 0; first load against that main -1, -17 and -40 bytes. Its 7 browser jobs are running, rig `ea9fbd901`.

- **2026-12-24 10:21 UTC: Live Challenge is clean, on the labels, as it would land after them.** `a5fe6f5cbc20666db5ee5a2d5a8599fadedf8702613938dbbebcfe66a2038679`, main `df50a21a8c9c`, tree `9473ba41d6031f905e10ee162c2bfa56a784b5fa`.
  - Platform suite 22,907 tests, 0 fail, 2 skipped; tools 2,035 pass; 16 plain checks and lint exit 0; ledger 0, `switchLedger.test.mjs` 14 of 14. First load against `df50a21a8c9c`: 0, -14 and -24 bytes.
  - All 38 emulator suites: 1,783 tests, 0 fail. The 27th was cut off by my run's time limit and was run again whole; the rest ran once.
  - Browser, rig `ea9fbd901`, no alarm: `live-challenge-option-b/browser` and `student-pass3-emulator-journeys/pass3-live-challenge-shell` pass.
  - Audit two: TAKE. **It waits for the owner's yes, for the labels to land first, and for no round or dry run to be open at the deploy.**
  - **The empty-list trap:** my scripts are checked. Three old ones gave a computed list to `node --test`; they now go through one guard that refuses an empty list, a name that is no file, and any emulator or integration suite. Each refusal was tried.

- **2026-12-24 09:43 UTC: the labels patch is clean, alone, as it would land.** Main moved to `96734c77e0d3` (#928); every patch still applies there.
  - **Labels** `d62fd23b6659e27049e2db869c1689e71d5968266b7c3c04e168cce7b6a05e34`, on main `df50a21a8c9c` (green on its own CI), tree `955b4156e917709e124fb0162da37432f616bd2b`: platform suite 22,899 tests, 0 fail, 2 skipped; tools 2,035 pass; 16 plain checks and lint exit 0; ledger 0, `switchLedger.test.mjs` 14 of 14; `every-question-renders` passes, rig `ea9fbd901`, no alarm.
  - Its first load against `df50a21a8c9c`: sign-in 137,041 to 137,039 bytes, student Home 707,037 to 707,002, teacher Home 821,741 to 821,706. No server function, rule or index changes, so no emulator suite is owed. Audit two: TAKE. **It waits for the owner's yes and nothing else.**
  - **Live Challenge** `a5fe6f5c…` on the labels, tree `9473ba41d603`: platform suite 22,907 tests, 0 fail, 2 skipped; tools, plain checks and lint clean; first load 0, -14 and -24 bytes. 28 of 38 emulator suites are in, 0 fail. The run was stopped once by its two-hour limit, during a suite, and goes on from there; that suite was run again whole.
  - **On main `96734c77e0d3`,** whose own CI is queued. Ledger 0 and `switchLedger.test.mjs` 14 of 14 on each:

    | Set | Tree |
    | --- | --- |
    | secure Test pair | `e8b6d7ef8597` |
    | similar-problem | `a87f8093e752` |
    | labels | `73a7d0bd3152` |
    | labels, Live Challenge | `337d2bd24c0c` |
    | similar-problem, regression | `480350333f84` |
    | typed words; with its CI file | `fad041935ca4`; `d92e1ce013bd` |

  - Each set's own tests pass there too, but for one file of Live Challenge's: `tests/integration/liveChallengeVersionDraw.test.mjs` runs only inside `npm run test:challenge-finish`, which passed on `9473ba41d603`. It has not run on this main.
  - #928 and these sets share one file, `scripts/lib/ciAreas.mjs`, with the typed-words CI file. It fits.
  - **Typed words with its CI file** is under test alone on this main now. **Regression is not:** it must be cut again when the labels land, so its full run comes after that cut.

- **2026-12-24 07:48 UTC: audit two CONFIRMED Live Challenge `a5fe6f5c…`** by diff, tree `9473ba41d603`. It still needs the owner's yes, and no round open at the deploy. Its full run comes after the labels', which is under way.

- **2026-12-24 07:39 UTC: READY, for the lanes lead: the secure Test pair, in one pull request, on main `df50a21a8c9c`** (main's own CI, run 51521541943, has not finished).

    | | |
    | --- | --- |
    | Files, in order | `SECURE-TEST-FACTORED-FORM-ACCEPTED.patch` `ddd53469213270466bf09906bbabb8481cb795f3d6fb38364f12f5f6654f0a63`, then `SECURE-TEST-FACTOR-BOX-KEY.after-959.patch` `619a18daa34b6c5bdb8dc1a159d4c050ac4fd81ba1dfef1060f20a301752355f` |
    | Tree | `9cba4b091c549849d790273b84178cd69a87e061`, the same in audit two's hands |
    | Audit, owner | audit two: TAKE. Owner: Q152 and Q204 |
    | Ledger, `switchLedger`, own tests | exit 0; 14 of 14; 26 of 26 |
    | Platform suite | 22,905 tests, 22,903 pass, 0 fail, 2 skipped |
    | Tools, plain checks, lint | 2,035 of 2,035; 16 exit 0; exit 0 |
    | First load against this main | 0 bytes: sign-in 137,041, student Home 707,037, teacher Home 821,741, the same on both |
    | Browser jobs CI picks that open a secure Test | `pass3-test-cycle-rich-tools` and `pass3-test-cycle-lifecycle` pass, no alarm, rig `c37cab0f2` |
    | Emulator suites | none owed: no server function, rule or index changes |
    | Risk, in one line | the browser jobs use made-up Tests, so none opens these two questions as a student; the platform tests grade every version of both through the server's own functions |

  - **Set a, similar-problem alone:** every gate clean too. On `df50a21a8c9c` its two browser jobs pass, no alarm, rig `c37cab0f2`. First load against main `60a4f37aa616`: 4, 10 and 21 bytes more (sign-in 137,015 to 137,019; student Home 706,575 to 706,585; teacher Home 821,135 to 821,156), the file count the same. It waits for the owner's yes.
  - **Running:** the labels alone, then Live Challenge on them.

- **2026-12-24 07:16 UTC: audit two takes the labels `d62fd23b…`, Live Challenge `09f6da0e…` and regression `05090919…`, each once the owner says yes,** and confirms the secure Test pair's tree `9cba4b091c54` on main `df50a21a8c9c`.
  - **Two sentences in my notes were wrong.** Live Challenge: the note said the server never mixes a box's own options. It does now. Put right at once, before its full run: the patch is `a5fe6f5cbc20666db5ee5a2d5a8599fadedf8702613938dbbebcfe66a2038679`, tree `9473ba41d603`, that one sentence and nothing else, sent back to audit two. Regression: one sentence about worked examples, to be put right when the patch is next cut.
  - **The secure Test pair alone on `df50a21a8c9c`:** platform suite 22,905 tests, 22,903 pass, 0 fail, 2 skipped; tools 2,035 pass; 16 plain checks and lint exit 0; the first-load check passes. Its two browser jobs are running, on rig `c37cab0f2`.

- **2026-12-24 06:36 UTC: set a, `SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION.patch` alone, is clean** on main `60a4f37aa616`, tree `f94ea37b9760`: platform suite 22,559 tests, 0 fail, 2 skipped; tools 2,031 pass; 16 plain checks and lint exit 0; the first-load check passes; `student-teaching` and `every-question-renders` pass. On `df50a21a8c9c` (tree `0e02b5f95318`) its own tests, ledger and `switchLedger` are green, and its two browser jobs run once more. **It waits for the owner's yes.** The byte count against its main is still to be written.
  - **Running:** the secure Test pair alone, tree `9cba4b091c54`. **Queued after it:** the labels alone, tree `955b4156e917`; then Live Challenge on the labels, tree `37590522ec8f`, with the 38 emulator suites.

- **2026-12-24 06:11 UTC: the two ASVAB keys (M90, M91) go to the whole-bank checker lane; my keys patches are withdrawn.** Its ASVAB-1 and ASVAB-5 set the same key as mine and audit two has taken both, so only its patches exist. My labels patch is cut alone on main `df50a21a8c9c`, `d62fd23b…`, tree `955b4156e917`, and the Live Challenge patch goes on it, tree `37590522ec8f`. Neither waits for the regression patch now. The first table of `slice-patches/README.md` has every set.
  - **Set a, similar-problem alone on main `60a4f37aa616`, tree `f94ea37b9760`: the platform suite is clean.** 22,559 tests, 22,557 pass, 0 fail, 2 skipped. Plain checks, first load and its browser jobs are running.

- **2026-12-24 06:05 UTC: every patch on main `df50a21a8c9c`** (tree `1219022437d2`, its CI not finished). Hashes and trees: the first table of `slice-patches/README.md`.
  - **Apply, same sha256:** similar-problem, factored form with the factor box's after-#959 form, number-box words and its CI file. Ledger 0, `switchLedger` 14 of 14, own tests green. No shared file with the nine merges.
  - **Did not apply, cut again:**

    | Patch | Met | What changed in the new cut |
    | --- | --- | --- |
    | Live Challenge level | #956, the same four reads in `liveChallengeFunctions.js` | main's reads kept as they are, with its guard that keeps secure Test questions out of games; only the draw is mine. Every other file but the records is the same, line for line |
    | regression | #959, the lines beside mine | the same three settings on the same four families; #959's wording kept |
    | keys, sentence, labels | #959 | Grade 7 (M12) dropped from the patch, main's mend kept; its test stays, taught #959's sentence and fraction, and is red if the key moves. The labels family goes from version 6 to 7. The ASVAB script change is gone: main has it. The ASVAB author scripts write exactly these drafts |
    | the ledger join | both | records only |

  - **A mistake of mine found on the way:** the README said the Live Challenge patch needs no other row. It needs the labels.
  - **Runs.** Set a's suite on `60a4f37aa616` goes on and counts. The pair's before-#959 form is no longer needed, so it is not run. Next, once, on `df50a21a8c9c`: the pair alone, tree `9cba4b091c54`.

- **2026-12-24 05:37 UTC: the worked-example patch `088595b2…`, WITHDRAWN: it mends a fault no student can meet.** Counted again by me on main `60a4f37aa616`, with the marker that marks Classwork and Practice: 300 questions, 1,455 examples, 0 faults. Counted by program, not looked at on a Classwork screen.
  - **Trees that held it:** `bc35513a37fc`, `8753c47f1111`, `8596f7d28ff8`, `e1f547b727ab`, `edeeb7de0caf` and the older stacks, all finished; and `164e5152fdc8`, on main with #959, **stopped before it gave any result.** No ready row rests on any of them.
  - **Running now, without it:** the landing sets, each alone: `f94ea37b9760`, then `b2e1b95bc671`, then `7f2f14ba27da`.

- **2026-12-24 05:35 UTC: the worked-example patch `088595b2…` is WITHDRAWN.** Audit two's verdict: do not take. I checked its reason in the code, screen by screen, and it is right. The mistake was mine; detail with the lanes lead. Main needs no mend here. The earlier entries that call it needed, or waiting only for an audit, are out of date. No other patch needs it. The full runs of `bc35513a37fc` and `164e5152fdc8` hold it, so no ready row may rest on them; the landing sets now queued do not hold it.

- **2026-12-24 05:11 UTC: the lanes lead's ruling: each landing set is tested alone, as it would land.** No ready row before that. The runs are queued one after another.

    | Set | Files, sha256 | On | Tree | Ledger | `switchLedger` | Own tests | Suite, plain checks, first load, browser |
    | --- | --- | --- | --- | --- | --- | --- | --- |
    | a | `SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION.patch` `11dff8c75780bd90503bed1f8415ece108da3dd95375a5dbde25126acf7b1a6b` | main `60a4f37aa616` | `f94ea37b9760` | 0 | 14 of 14 | 2 of 2 | queued |
    | b, before #959 | `SECURE-TEST-FACTORED-FORM-ACCEPTED.patch` `ddd53469213270466bf09906bbabb8481cb795f3d6fb38364f12f5f6654f0a63`; `SECURE-TEST-FACTOR-BOX-KEY.patch` `98497a891cb66ffa4551a09974d0ce58d9cb3fa555d11ba9b58c27e6b6395428` | main `60a4f37aa616` | `b2e1b95bc671` | 0 | 14 of 14 | 26 of 26 | queued |
    | b, after #959 | the first file again; `SECURE-TEST-FACTOR-BOX-KEY.after-959.patch` `619a18daa34b6c5bdb8dc1a159d4c050ac4fd81ba1dfef1060f20a301752355f` | main with #959 | `7f2f14ba27da` | 0 | 14 of 14 | 26 of 26 | queued |

  - **The owner's word.** b: Q152 and Q204. **a: I find no decision that names it** (decisions page read to Q430), so it is a question for him and not a ready row. What he would be asked: on 16 of 52,180 examples tried, the student is shown another worked example of the same kind. **No answer is showing today;** the leak check mistakes part of a longer number for the answer, and the patch steers round that. No wording changes.
  - **Server functions, rules, indexes:** none of the three changes one. a changes one file of the student app, b only the data of one secure Test and its author scripts. So no emulator suite is owed.
  - **The worked-example patch** goes to audit two; it has the branch, the path and the hash.

- **2026-12-24 05:08 UTC: every run owed on the stacked patches is finished. No red that is mine.**
  - **On main `498674247c56`** (green on CI), tree `bc35513a37fc`: platform suite, tools, plain checks, lint, first load, 38 emulator suites. All clean.
  - **On main `53bbd182c`,** tree `edeeb7de0caf` (with `NUMBER-BOX-KEEPS-TYPED-WORDS-CI.patch`): the 8 browser jobs whose drivers open a screen my patches change. 8 pass, `numberBoxWords.mjs` among them.
  - **On main `60a4f37aa616`,** tree `8596f7d28ff8`: the 3 browser jobs that open the calculator or the secure Test. 3 pass.
  - **Not run here on a main newer than `5083a3cd6`:** the other browser jobs. CI on the pull request covers them.
  - **What each patch still waits for:**

    | Patch | Audit | Owner | Meets #959 |
    | --- | --- | --- | --- |
    | similar-problem | take | none needed that I know of | fits |
    | factored form with factor box | take, both forms | yes to the fixes (Q152, Q204) | fits, with the second form |
    | worked example | **owed** | detail with the owner | fits |
    | Live Challenge level | take | **yes owed** | fits |
    | number-box words | take with one change, made; whether the audit has read the change is not recorded here | **yes owed** | fits |
    | regression | take | **yes owed** | cut again |
    | keys, sentence, labels | take on the older key cut; no verdict on this cut recorded here | not recorded here | cut again |

  - **Now running:** the platform suite, tools, plain checks and first load on main `60a4f37aa616` with #959 and the six patches that fit there, tree `164e5152fdc8`, ledger exit 0. #959 will probably land first, so this is the state they would land on.

- **2026-12-24 03:35 UTC: audit two CONFIRMED `SECURE-TEST-FACTOR-BOX-KEY.after-959.patch` `619a18da…`,** both changed expectations and all three trees. Each old value put back is red at its one place, and a new Grade 8 box keyed to a label is red too. It ran 348 nearby tests and 17 plain checks: all pass. Two conditions: keep it in one pull request with `SECURE-TEST-FACTORED-FORM-ACCEPTED.patch` (landing it second needs the extra record file, as before), and count again if #959 moves from `3c68e39ae129`.

- **2026-12-24 03:28 UTC: the last full run is complete and clean on main `498674247c56`, stacked tree `bc35513a37fc`.** All 38 emulator suites the workflow names: 1,700 tests, 1,700 pass, 0 fail. Platform suite, tools, plain checks, lint and first load were already clean there (entry of 02:44). Still running: the browser jobs my patches reach, on `53bbd182c`, then the calculator and secure Test jobs on `60a4f37aa616`.

- **2026-12-24 03:26 UTC: my patches against #959** (`3c68e39ae129`, merged locally onto main `60a4f37aa616`, tree `67f73b11bd49`).
  - **`SECURE-TEST-FACTOR-BOX-KEY.after-959.patch`, sha256 `619a18daa34b6c5bdb8dc1a159d4c050ac4fd81ba1dfef1060f20a301752355f`, for audit two.** The form `98497a89…` is for before #959 only. **Two expectations change, not one,** both in `tests/platform/choiceBoxKeysAreOptions.test.mjs`; the first red hid the second. The question bank, its author scripts and the ledger rows are the same in both forms; the note has one new paragraph.

    | Expectation | Before | After | Why |
    | --- | --- | --- | --- |
    | choice boxes in the grade 8 bank | 96 | 99 | #959 gave three questions a choice box: `mm_gen_8_8_2B_reverse-radicand`, `mm_gen_8_8_10A_reverse-translation`, `mm_gen_8_8_11A_trend-predict` |
    | boxes that nothing marks | one, `mm_A_3C_v2_multi-feature-intercepts version 1 diagnosis` | none | #959 took that box away. The test is stricter: any unmarked box is now red |

    Counted by the test and by a second program that shares only the function listing a family's versions: 99 in both. **Proof the test can fail:** one grade 8 box deleted, red; main's unmarked box put back, red. The patch's own tests with the switch-ledger test: 40 tests, 40 pass. Lint and ledger: exit 0. No whole suite on this tree yet: #959 is not on main.
  - **Three bank patches do not apply on #959** and must be cut again: `PATH-BANK-REGRESSION-TOLERANCE`, `PATH-BANK-KEYS-SENTENCE-LABELS` and the ledger join. #959 rewrote questions beside the same lines and raised the versions. **What #959 already mends:** the Grade 7 question's choices (M12), in its own words. **Not mended by it:** the two ASVAB keys (M90, M91), the two labels, and M47.
  - The similar-problem, worked-example, Live Challenge, factored-form and number-box patches apply with the same sha256, ledger exit 0, and their own tests pass.

- **2026-12-24 02:46 UTC: main `60a4f37aa616` (#965 on top of #966): every patch applies,** same sha256, stacked tree `8596f7d28ff8`, whole-stack ledger exit 0, no shared file. The runs on `498674247c56`, whose own CI is green, go on and count.
  - #965 changes the calculator panel. It draws the typing box that `NUMBER-BOX-KEEPS-TYPED-WORDS.patch` changes. So after the runs under way, the browser jobs that open the calculator or the secure Test run once more on this main.
  - My patches' 11 own platform test files on this tree: 72 tests, 72 pass.

- **2026-12-24 02:44 UTC: the last full run is clean so far, and both teacher views show my patches the same.**
  - **On main `498674247c56`, stacked tree `bc35513a37fc`:** platform suite 22,582 tests, 22,580 pass, 0 fail, 2 skipped. Tools 2,031 pass, 0 fail. The 16 plain checks and lint: exit 0. The first-load check passes. The emulator suites are running.
  - **First load, gzip bytes, main `498674247c56` then the stack:** sign-in 137,010 then 137,005; student Home 706,578 then 706,550; teacher Home 821,170 then 821,142. The same 19, 192 and 232 files, so nothing is added.
  - **The browser list has ended** (main `5083a3cd6`, tree `8753c47f1111`): 65 of 70 pass. The five red are known rows of `KNOWN-LOCAL-RESULTS.md` and nothing else: `teams-family-emails`, and the four forced-colours jobs, where only the self-test case `math-fixed-colour` fails and the certification passes.
  - **Main `53bbd182c` (#966):** every patch applies, same sha256, stacked tree `e1f547b727ab`, whole-stack ledger exit 0, no shared file. It changes student deletion, and one Live Challenge file that is not mine (`liveChallengeClassPoints.mjs`).
  - **Now running there:** the eight browser jobs whose drivers open a screen my patches change, with the number-box check. **Risk, in one line:** the other browser jobs did not run here on a main newer than `5083a3cd6`; CI on the pull request covers them.
  - **Both teacher views:** table in `slice-patches/README.md`.

- **2026-12-24 01:16 UTC: which teacher view each patch was checked in: none in the new view yet.** By reading, no patch of mine changes a teacher screen's layout or words, and both views draw the same preview components. The browser check in both views is owed before any patch a teacher can meet is called ready. It waits for the browser list, so the machine is not overloaded. The table is in `slice-patches/README.md`.

- **2026-12-24 00:59 UTC: every patch still applies on main `498674247c56`** (after #964, #925 and #926), same sha256, in the landing order. Stacked tree `bc35513a37fc`. Whole-stack switch ledger: exit 0. None of the 245 files main changed is a file of mine, and none of my patches is on main yet. No suite has run on this tree yet.
  - **Browser jobs, on main `5083a3cd6`, tree `8753c47f1111`: the run goes on there.** 58 of 70 pass, 1 is red, 11 are still to finish. The red is `teams-family-emails`, and only by its row in the rig's `KNOWN-LOCAL-RESULTS.md`: both commands exit 9 because the drivers answer an outside address themselves. Every check in them is `ok`, and the job's third command passes. The run was stopped twice by its two-hour limit and carried on; passes are kept.
  - **After it, once, on the newest main:** platform suite, tool tests, plain checks, first-load bytes, the emulator suites, and the browser jobs that main's moves and my patches both reach. The other browser jobs will not run here on the newer main: CI on the pull request covers those.

- **2026-12-23 20:10 UTC: every emulator suite `full-platform-suite.yml` names is clean on the stacked patches:** 38 suites, 1,700 tests, 0 fail. Main `716113f5d`, tree `43ad4e7bdd20`. With the platform suite, tool tests, plain checks and lint already clean there, only CI's browser jobs are left on this round. They run on main `5083a3cd6`, tree `8753c47f1111`. Then the platform and emulator suites once more, on the newest main.

- **2026-12-23 20:04 UTC, for the integrator: what else guards the question banks.** One choice box a student can be given was deleted from each bank file in turn (the whole question, where questions have one box). Then the 118 other platform tests that read a bank ran, with four release and seed checks. **Every deletion was caught by something else too.** With nothing deleted: 1,142 tests, 0 fail. Tree `fcc22b00db22`, main `716113f5d`.

  | Bank | Other tests red | Release and seed checks red |
  | --- | --- | --- |
  | `algebra1_district_dol2` | 4 | none |
  | `algebra2_honors_polynomials_radicals_test` | 2 | none |
  | `act` | 13 | the test-prep release |
  | `digitalSAT` | 11 | the test-prep release |
  | `tsia2` | 12 | the test-prep release |
  | `asvab` | 7 | none |
  | `algebra1` | 5 | `release:path:verify`, the Algebra seeds |
  | `algebra2` | 2 | `release:path:verify`, the Algebra seeds |
  | `grade6` | 7 | `release:path:verify` |
  | `grade7` | 7 | `release:path:verify` |
  | `grade8` | 6 | `release:path:verify` |

  - **The weakest is `algebra2`.** Its two tests, and both checks, only compare the bank with its copy, its source or its release. A box dropped from the source and built through would pass all four. There `choiceBoxKeysAreOptions.test.mjs` is the only one of these that counts. This is read from what went red, not tried.
  - **One deletion for each bank,** so another box in the same bank may be guarded by fewer.

- **2026-12-23 19:45 UTC: main moved to `5083a3cd6` (#901).** Every patch applies unchanged, none shares a file or a ledger record with it, ledger exit 0 on the whole stack. Trees in landing order: `9ee583a36f07`, `82808c1f63ff`, `442260fb9231`, `2c779cf38059`, `298ea215addc`, `e091976b98aa`, `79af66a0c1c3` and `07312deee5f1`, `8753c47f1111`.
  - **CI's 70 browser jobs had still not started, so all of them run once on this main,** tree `8753c47f1111`, with #901's new `colleagueClassJourneys.mjs` in the list.
  - **Emulator suites on main `716113f5d`, tree `43ad4e7bdd20`:** 21 done, 0 fail. The rest go on.

- **2026-12-23 19:24 UTC: the lanes lead's rulings.** The patch files stay as they are, same hashes. Two matters on these pages now say only "detail with the owner". CI's 70 browser jobs run once on main `7ce89961f`, tree `962cafb20010`.

- **2026-12-23 19:23 UTC: the regression patch waits for the owner's yes;** the lead has asked him, with no answer yet. It marks more strictly: detail with the owner. That detail is off these pages, by the lead's ruling.
  - **CI's browser jobs run on main `7ce89961f`, all 70, once,** tree `962cafb20010`: the same patch files as `fcc22b00db22`, laid on that main. The lead agreed, since none had started.

- **2026-12-23 19:22 UTC: audit two's verdict on `PATH-BANK-REGRESSION-TOLERANCE.on-similar-problem.patch` `4992ef0d…` is TAKE, once the owner says yes and CI's browser jobs are in.** Neither is in yet. The lead has been asked whether the owner has already answered for this one.

- **2026-12-23 19:20 UTC: audit two's verdict on `SECURE-TEST-FACTOR-BOX-KEY.patch` `98497a89…` is TAKE,** and `SECURE-TEST-FACTOR-BOX-KEY-LEDGER.landing-second.patch` `c7cd56a2…` works. It noted that the patch's ledger note still says 3,258 choice boxes; there are 3,260 now. Left as it is, so that the hash stays the one audited. On the regression patch it waits for the clean suite, which it now has.
  - **Main moved to `7ce89961f` (#951).** Every patch applies unchanged and none shares a file with it; ledger exit 0 on the whole stack. Trees in landing order: `c8807c5baeb6`, `9bd151661072`, `fa98337db829`, `8c0b059c2b08`, `121ec955db49`, `d063d93f6790`, `e45284bc4650` and `17ba4ea0b719`, `962cafb20010`.
  - **Done on `43ad4e7bdd20`:** `tests/tools`, 2,031 pass; the 16 plain checks and lint, exit 0. The emulator suites go on. CI's browser jobs follow on `fcc22b00db22`, main `716113f5d`, then what #951 names, and the whole suite again on the newest main.

- **2026-12-23 19:02 UTC: the whole suite is clean on the stacked patches, main `716113f5d`, tree `43ad4e7bdd20`, nothing beside it:** 22,492 tests, 22,490 pass, 0 fail, 2 skipped. The ten tests of `warmupReopenServerLifecycle.test.mjs` that timed out before pass inside this run.
  - **The top tree is now `fcc22b00db22`.** It differs from that one in a single file, `choiceBoxKeysAreOptions.test.mjs`, run by itself there: 3 of 3.
  - **Did "at least 3,000" loosen that test? Yes.** A box deleted from a bank would have gone unseen. The lanes lead ruled it must stay exact, and it now is, per bank file. One box deleted from each of the eleven banks: red every time. New sha256 `98497a891cb66ffa4551a09974d0ce58d9cb3fa555d11ba9b58c27e6b6395428`; `d7feac5a…` is withdrawn.
  - **Running:** tool tests, plain checks and every emulator suite the workflow names, on `43ad4e7bdd20`; and the same eleven deletions against every other test that reads a bank, to show what else guards them.
  - **Owed:** CI's 70 browser jobs, all on main `716113f5d`. None has started.

- **2026-12-23 18:20 UTC: the suite on the stacked patches found a fault in one of mine. It is mended; that patch needs an audit's eye again.** Main is now `716113f5d` (#949); every patch applies, whole-stack ledger exit 0, #949's new test passes.
  - **The fault:** the test in `SECURE-TEST-FACTOR-BOX-KEY.patch` pinned the number of choice boxes in the banks, and #941 added some. The patch would have turned CI red. The test now counts them from the bank files. Old and new lines, and what I broke to check it, are at the head of `slice-patches/README.md`. New sha256 `d7feac5a544ae267fe2f53582c734ff20085f3f35d0f493ef4b5e3b52c65fe4e`.
  - **The run on main `c31cb695c`, tree `0afc3eac3`:** 22,481 platform tests, 22,468 pass, 11 fail, 2 skipped. One failure is the fault above. The other ten are `warmupReopenServerLifecycle.test.mjs`, whose set-up timed out while the machine was busy; alone it passes 10 of 10. `tests/tools` 2,031 pass; the 16 plain checks and lint exit 0; first load 0 bytes by content on all three pages; emulator suites run so far 320 pass, 0 fail.
  - **Now running:** all of it again on the final tree `43ad4e7bd`, with nothing beside it, and this time every emulator suite the workflow names, not six. CI's browser jobs follow.

- **2026-12-23 17:29 UTC: main moved to `6cfea1a58` (#952). Every patch applies unchanged,** same sha256; ledger exit 0 on the whole stack. None touches `functions/authoringFunctions.js` or its record. A records-only file is new, for landing the two secure-test patches one after the other. Trees and routes are at the head of `slice-patches/README.md`.

- **2026-12-23 17:18 UTC: the survey of answer forms is done,** read only, on main `c31cb695c`: `docs/handoffs/lanes/answer-forms-survey/README.md`. 1,871 questions with a box to type in, 56,679 answers, each typed into the app's own box. Most forms are marked right. The ranked list of those that are not is on that page, with the counts, the causes and two pictures. The screen and the server never disagreed. Nothing was changed.
  - **The whole suite is still running on the stacked patches.** Ten tests of one file, `warmupReopenServerLifecycle.test.mjs`, have failed so far: its set-up waited 60 seconds for a module and gave up, while I was starting the browser rig on the same machine. That shard runs again with nothing beside it before any result is reported.

- **2026-12-23 16:38 UTC: the regression patch passed every suite on main `dc8f618d2`; then main moved to `c31cb695c`, and the queue is cut again there.** The lanes lead's landing order is at the head of `slice-patches/README.md`: regression first, then keys, sentence and labels.

  | What ran on the regression patch, tree `e621c33cd`, main `dc8f618d2` | Result |
  | --- | --- |
  | Whole platform suite | 22,331 tests: 22,329 pass, 0 fail, 2 skipped |
  | `tests/tools` | 2,031 pass, 0 fail |
  | The 16 plain checks of `full-platform-suite.yml` | exit 0 each; so does lint |
  | First load, by content | 0 bytes for sign-in, student home and teacher home; no first-load file changed |
  | Emulator suites that read the Path bank | 31 files together, 284 pass; path release 4; choice report 5; Live Challenge launch 11; automatic finish of a test 11. 0 fail |
  | Switch ledger | exit 0 on its parent and on main |
  | CI's browser jobs | **not run.** They will run once, on the whole stack |

  - **On `c31cb695c`:** #941 changed 141 question families, none of them mine. Only the release identity and the ledger rows had to be made again. The ledger on the whole stack exits 0, release verify 0, family versions 0. The suites have still to run there.
  - **The 20 worked examples** that the regression patch now lets through are listed in the README, each with how far its numbers are from what the question accepts. None is accepted.

- **2026-12-23 15:47 UTC: the queue is cut again on main `dc8f618d2`. Nothing is offered yet:** the whole suite is running on the regression cut, and the others wait their turn. Files, trees and sha256 are in `slice-patches/README.md`.
  - **What ran on each cut so far:** the switch ledger on its parent and on main, exit 0; `switchLedger.test.mjs`, 14 of 14; its own tests and the bank's, all passing; for the bank patches, release verify, exit 0.
  - **The regression patch edits one expectation,** `tests/platform/similarProblemAvoidsAnswerFraction.test.mjs`, last line of the first test: `withheld: 40` becomes `withheld: 20`. The patch lets 20 more worked examples be shown, and that is what the number counts. SIMILAR-PROBLEM's own copy of the test on this cut: 1 of 2 fails, at that line only.
  - **Bank keys** now hold three families, not four. #931 has repaired the grade 6 inverse question.
  - **Two ways to land the bank patches,** because regression and keys both rebuild the release identity. *Keys first:* keys, sentence, labels and their join; the regression patch then needs its release identity built again. *Regression first:* SIMILAR-PROBLEM, regression, then keys, sentence and labels as one file. For all of it as one pull request, add the one-pull-request join.
  - A worked example matter, mended by the worked-example patch: detail with the owner. Its test fails without the patch. An earlier count of mine was wrong by two and is corrected.

- **2026-12-23 15:23 UTC: back from the archive. Nothing was unpushed;** this branch was at `4310b0ef1` here and on GitHub. The container is new, so the old working copies are gone; every patch file is here with the sha256 the README gives. The night survey of answer forms was never started: its message reached me only now.
  - **My patches on main `dc8f618d2`** (#946 and before; the unit patch merged with #930):

  | Patch | On this main |
  | --- | --- |
  | Regression | Its content applies, on SIMILAR-PROBLEM. #946 does not affect it: its tests pass on the new checking. The release identity and the ledger rows need a new cut, because #931 and #944 changed the bank. Tried in a trial: release build and verify, path release, family versions and answer acceptance all exit 0; 53 of 53 related tests |
  | SIMILAR-PROBLEM | Applies as it is, tree `e51df3047`, ledger exit 0 |
  | Factored form, factor box | Apply as they are, tree `5e7b8eeb0`, ledger exit 0, 26 of 26 tests |
  | NUMBER-BOX-KEEPS-TYPED-WORDS | Applies as it is, tree `81da3c2fe`, ledger exit 0, 4 of 4 tests |
  | Bank keys | Needs a new cut. #931 has already repaired one of its families, the grade 6 inverse question, in its own words. That family comes out of the patch; the rest of the content applies |
  | Sentence, labels | Go on top of keys, so they follow its new cut. The content of labels applies |
  | Live Challenge | One ledger record file collides, `functions/testCycleFunctions.js.json`. No other file does |

  - **The worked-example guard:** the exact files are with the lead. Nothing is cut.

- **2026-12-23 03:36 UTC: NUMBER-BOX-KEEPS-TYPED-WORDS has a clean full suite.** `6c08c163…`, head `3e7594c62` on main `06dfdc163`: 5,465, 5,536, 5,283 and 5,872 tests, **22,156 in all, 0 fail, 2 skipped**; lint, build and first load exit 0. The container restarted between shards 2 and 3; all four ran on the same head. It waits for the audit to read the change, and for the owner's yes.

- **2026-12-23 03:00 UTC: NUMBER-BOX-KEEPS-TYPED-WORDS, audit verdict on `01cc006f…`: take with one change. Made.** My claim that no answer becomes wrong was false: "1.5 times 10^3" and "3 times pi" were right on main and wrong with the patch. "times" stays a sign now.
  - I checked every other shortcut word the same way, 174 of them in 21 number forms. Two more forms of "times" would have been lost and are kept. What is still lost is a Greek letter typed by name where the answer is that letter; no number box in the content has one.
  - New file `6c08c163…`, on main `06dfdc163`; the CI patch is unchanged and applies on it. Its full suite is running, alone; I stopped the one on the old cut after 2 clean shards.

- **2026-12-23 01:42 UTC: the number-box patch is now two.** The workflow and `scripts/lib/ciAreas.mjs` are the integrator's files, so they are out of NUMBER-BOX-KEEPS-TYPED-WORDS (now `01cc006f…`) and in a small patch of their own, NUMBER-BOX-KEEPS-TYPED-WORDS-CI (`f3568bda…`), for the lead to put to the integrator. No product code and no test changed. The full suite goes on: it runs on `e2206e884`, the same code with the CI lines still in.

- **2026-12-23 01:37 UTC: NUMBER-BOX-KEEPS-TYPED-WORDS is cut** (`4de3a366…`, polish walk row 335), on main `870b3d781`. A number box keeps the words typed in it; every other kind of box is unchanged. 20 answers become right and none becomes wrong; the README lists the 20. **It waits for the owner's yes,** because it narrows his ruling of 18 December on shortcuts. Its full suite is running, alone.

- **2026-12-23 00:49 UTC: polish walk row 335 claimed, not cut.** Why a number box turns "40 visitors" into "40visit ∨ s", which boxes and words, and the smallest fix: see "Claim: typed words in a number box stay words" above. It needs the lead's word and the owner's yes.

- **2026-12-22 23:26 UTC: the audit says take both, SIMILAR-PROBLEM and regression, with no change.** Trees on main `870b3d781`: SIMILAR-PROBLEM `5c418e96a` alone and `c58748117` on keys + sentence + labels; with regression `4f4ed2287`.
  - If keys, sentence and labels merge first and regression follows as its own pull request, the ledger check fails: two rows for `src/platform/path/pathReleaseManifest.generated.js` are keyed against today's main. I tried the re-key and it gives exit 0. I cut it when the lead says so.
  - The lead is running the five-patch stack on `870b3d781`.

- **2026-12-22 23:26 UTC: Live Challenge on the new main has a clean full suite.** LIVE-CHALLENGE-LEVEL-NOT-ASKED.on-3c11bfcef (`3a23bf34a37a6aa40b312f8c46ee70d2a933f0a04536137420cecb07ffd4d9f6`, tree `2e674dd68` on main `3c11bfcef` + keys + sentence + labels): 5,360, 5,547, 5,388 and 5,825 tests, **22,120 in all, 0 fail, 2 skipped**. Lint, build, first load and the six bank and release checks exit 0; content adds 0 bytes to every first load. The audit has confirmed this cut. Only the owner's yes is missing.
  - No suite of mine is running. The worked-example guard patch waits for the integrator's word; SIMILAR-PROBLEM and regression are with the audit.

- **2026-12-22 23:01 UTC: SIMILAR-PROBLEM and regression are with the audit,** in that order.

  | | SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION | PATH-BANK-REGRESSION-TOLERANCE.stacked-on-keys |
  | --- | --- | --- |
  | sha256 | `11dff8c75780bd90503bed1f8415ece108da3dd95375a5dbde25126acf7b1a6b` | `971f4d84a1f22a5b415b670f6b673495cb660064a8011db3c7aadebbe7740e41` |
  | Head | `2eb03b5d8`, on main `d542afea7` | `ade82201c`, on `53cb8403c` + keys + labels + SIMILAR-PROBLEM |
  | Tree there | `8c313e82f` | `16abf8534` |
  | Tree on main `3c11bfcef` | `fe041c94c` alone; `f056a5dac` on keys + sentence + labels | `c2580ec9b`, on keys + sentence + labels + SIMILAR-PROBLEM |
  | Full suite | 22,083 tests, 0 fail, 2 skipped | 22,094 tests, 0 fail, 2 skipped |

  - The worked-example guard patch still waits for the integrator's word on `src/platform/supports/families/`.

- **2026-12-22 23:01 UTC: the regression patch's full suite is clean, so it and SIMILAR-PROBLEM are both ready for the audit.** PATH-BANK-REGRESSION-TOLERANCE.stacked-on-keys (`971f4d84…`, head `ade82201c`): 5,525, 5,613, 5,310 and 5,646 tests, **22,094 in all, 0 fail, 2 skipped**. Lint, build, first load and the six bank and release checks exit 0; content adds 0 bytes to every first load.
  - Live Challenge on the new main has passed 2 of 4 shards.

- **2026-12-22 22:15 UTC: the unit patch is ready.** NUMBER-BOX-ACCEPTS-OWN-UNIT (`e0b90910…`): full suite 5,554, 5,472, 5,534 and 5,530 tests, **22,090 in all, 0 fail, 2 skipped**; lint, build and first load exit 0. It ran on `1f00198e6`, the same product code; the note and one test line came after.
  - Live Challenge's full suite has started on the new main (tree `2e674dd68`). Regression has passed 1 of 4 shards.

- **2026-12-22 21:36 UTC: SIMILAR-PROBLEM's full suite is clean.** SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION (`11dff8c7…`, head `2eb03b5d8` on `d542afea7`): 5,503, 5,569, 5,445 and 5,566 tests, **22,083 in all, 0 fail, 2 skipped**. Lint, build and first load exit 0; content adds 0 bytes to every first load. The audit reads it with the regression patch, whose full suite has started.

- **2026-12-22 21:35 UTC: Live Challenge for the new main (`3a23bf34…`) is confirmed by the audit.** Only the record file differs from `d96e5056…`, and beside slice 1b each change means what it meant alone; 155 of 155 on its emulator files. It needs a full suite on this cut, which I run after regression, and the owner's yes.
  - **Keys, sentence and labels are READY on the lead's board,** as one pull request of three commits: the lead's full run of the three gave 22,105 passed, 0 fail, 2 skipped.
  - The lead is running the unit patch and the options shuffle together on `3c11bfcef`.
  - Mine: the unit patch has passed 2 of 4 shards, SIMILAR-PROBLEM 3 of 4.

- **2026-12-22 21:24 UTC: the unit patch is final, and main is now `3c11bfcef`** (#903, #904, #907, #909 and #917 merged).
  - **NUMBER-BOX-ACCEPTS-OWN-UNIT (`e0b90910…`): the audit confirms it, take.** Its full suite has passed 1 of 4 shards.
  - All my patches apply on the new main with ledger exit 0, except Live Challenge. #903 is teacher-boundary slice 1b, and it adds the same ledger record file. I cut Live Challenge for the new main (`3a23bf34…`): the code is the same, and the record file keeps both lists.
  - On that cut: the version draw and Second Chance tests, secure exam navigation and test-cycle certification all pass on the emulator. No full suite was started for it.
  - SIMILAR-PROBLEM has passed 3 of 4 shards.

- **2026-12-22 21:10 UTC: the unit patch's code is confirmed by the audit.** It read `1485c3d1…`: take it as it is.
  - The note was wrong to say nothing else takes less than on main. Its table now has every kind the audit named: a length squared or cubed, all the square lengths, and "person hours". One test line now holds the condition that no test held.
  - New file `e0b90910…`: the note and that test line only, no product code. This is the last cut unless a suite goes red.
  - The full suite is running on the same product code (`1f00198e6`).

- **2026-12-22 20:56 UTC: what "after slice 1b" means for Live Challenge.** Only that both change `functions/testCycleFunctions.js`, so the one that merges second re-cuts if the lines move. The record file it shares with the integrator's careful clock is `docs/plans/switch-ledger/functions/liveChallengeFunctions.js.json`, new in both.
  - The worked-example guard patch waits for the lead's word.

- **2026-12-22 20:53 UTC: the lead accepts the reason for 40 to 20.** The regression patch goes to the audit with SIMILAR-PROBLEM once both suites are clean. The gap on main is written up above, "Worked examples", with lessons measured: none has such a question.

- **2026-12-22 20:51 UTC: Live Challenge is ready, and the unit patch has the audit's second change.**
  - **LIVE-CHALLENGE-LEVEL-NOT-ASKED (`d96e5056…`):** full suite 22,095 tests, 0 fail, 2 skipped. Every gate is finished. It still needs the owner's yes.
  - **NUMBER-BOX-ACCEPTS-OWN-UNIT, audit verdict on `cc0cc4d5…`: take with one change.** The cut took away more of main's rule than its note said: "Number of students per bus" no longer took `30 students`. That is put back. New file `1485c3d1…`; its note has a table of every kind of label that is read differently from main. Its full suite has started again.
  - SIMILAR-PROBLEM's last two shards have started.

- **2026-12-22 20:44 UTC: why the regression patch turned SIMILAR-PROBLEM's test red.** The together-tester found it: the test pins 40 worked examples withheld, and with the regression patch the count is 20.
  - **20 is right.** The guard withholds an example whose answer states a number the question would accept, and it reads the question's own tolerances to know. Four families now have narrower ones, so fewer examples are withheld. The server's marking accepts no number from any of the 1,200 examples shown beside them.
  - The regression patch is cut again (`971f4d84…`): the count moves with its reason in the note, and a new test holds every example to the server's marking. SIMILAR-PROBLEM is unchanged.
  - A worked example matter, mended by the worked-example patch: detail with the owner.

- **2026-12-22 20:10 UTC: the factor box is ready, and the unit patch has the audit's change.**
  - **SECURE-TEST-FACTOR-BOX-KEY (`8a5b8b37…`):** full suite 22,089 tests, 0 fail, 2 skipped. Every gate is finished.
  - **NUMBER-BOX-ACCEPTS-OWN-UNIT, audit verdict on `6bca9446…`: take with one change.** "How many square feet …?" was read as feet. The change is made: the whole unit is read, or none. New file `cc0cc4d5…`, ready for the audit to read; its full suite is running.
  - Typing the new units into the real answer box showed a second gap, now closed: the box rewrites "or" and "and" inside words such as "visitors" and "candles".
  - Live Challenge's full suite has passed 2 of 4 shards.

- **2026-12-22 19:32 UTC: the labels patch is ready.** PATH-BANK-DOMAIN-RANGE-LABELS-NAME-THE-LETTER (`43b5fd74…`), run on `f38577497`, base main `53cb8403c` + keys: the full suite in four shards is 5,493, 5,581, 5,268 and 5,745 tests, **22,087 in all, 0 fail, 2 skipped**. Lint, build, first load and all six bank and release checks exit 0. The audit had said take once this ended clean.
  - Live Challenge's full suite has started, on `5fd9a8349`.

- **2026-12-22 19:26 UTC: two more audit verdicts.**
  - **SECURE-TEST-FACTOR-BOX-KEY (`8a5b8b37…`): take, no change.** The audit tried the owner's search on an emulator: it writes nothing and found both the Test and the Retest. Trees on main `32a5b9bb4`: `7be1ed380` with the factored form, then `2bd5a2223`. Shards 3 and 4 of its full suite are still to end; then the lead runs the two patches as one stack.
  - **Live Challenge's note (`d96e5056…`): confirmed.** Its full suite is still owed.
  - **The unit patch is next in the audit.** The together-tester measured it separately: `answerUtils` is 52 bytes smaller and nothing else changes, as I had it.

- **2026-12-22 19:23 UTC: Live Challenge is confirmed by the audit: take, once its full suite ends clean.** It read `e17ba838…`: 5,640 replays, none at another version; 19,200 first-round draws the same as before the change.
  - Its two small points are in the note now: which files the emulator count covers (232 tests, all pass), and what the 276 unchanged replays compare. Only the note changed; the new file is `d96e5056…`.
  - The factor-box patch is with the audit. The lead's full run of the factored-form patch passed (22,096 tests, 0 fail, 2 skipped) and it is READY on the lead's board, to open as one stack with the factor box.
  - The labels suite has passed 3 of 4 shards.

- **2026-12-22 19:10 UTC: three decisions, and the secure test's factor box is cut.**
  - **Unit patch (`6bca9446…`):** the integrator has allowed, in writing, `functions/lib/mathPath.js`, `fieldUnits.mjs`, the new `fieldUnitReading.mjs`, `formSpecificFieldGrading.mjs` and `teacherPathRuntime.js`, "in the zero-growth form only". It goes first and the options-shuffle patch stacks on it. It goes to the audit when its full suite ends clean. The integrator's new courses lane is building an exact-answer checker for My Math Path; its file list comes before either of ours opens.
  - **SECURE-TEST-FACTOR-BOX-KEY:** the owner said yes (Q204). The product regrades nothing; any change to a mark is the teacher's. He wants to know which students drew the box, so the note carries a read-only search for him to run himself. We never run it.
  - **Bank keys and sentence:** the lead accepts the first-load measure with names held still, 0 on all three paths, and is posting the stack as ready.
  - Main is now `32a5b9bb4` (#899 and #900 in). Nothing is re-based; each patch states its base.

- **2026-12-22 19:05 UTC: the bank keys patch adds no content to the first load.** The lead's exact measure showed 5 to 38 bytes more. The file the patch changes is not in the first load; the bytes are new file names compressing by chance. Raw size is the same to the byte, and my own build of the same patch gives +6, +3 and -9. Numbers and method: `docs/handoffs/lanes/first-load-measure/bank-keys.md`.

- **2026-12-22 18:55 UTC: two audit verdicts, and the change one of them asked for.**
  - **Labels (`43b5fd74…`): take, once its full suite ends clean.** Caution from the audit: its release-identity rows are written against main, so with the keys patch already merged it fails the ledger alone. The lead's ruling: keys, sentence and labels are offered together as one stack. No re-key.
  - **Live Challenge (`53d3fc3f…`): take with one change.** A Second Chance round could come back as another version, often a harder one. The change is made: it keeps the version of the round it replays, with new numbers. New file `e17ba838…`, ready for the audit to read. All 209 Live Challenge emulator tests pass; the full suite has to run again.
  - The owner's note in the Live Challenge patch now says plainly that a teacher who picks short rounds can meet DOK 3 questions and longer rounds. It also warns that the release check prints teachers' email addresses.

- **2026-12-22 18:31 UTC: Live Challenge is ready for audit, and the unit patch no longer adds to the first load.**
  - LIVE-CHALLENGE-LEVEL-NOT-ASKED: 22,094 tests, 0 fail, 2 skipped; first load 0 bytes on all three paths. It still needs the owner's yes.
  - NUMBER-BOX-ACCEPTS-OWN-UNIT is cut again. The first cut added 491 bytes to the student and teacher homes. This one takes 54 off each. The full suite has to run again, so it is not ready.
  - The labels patch and the secure test's factor box are still in their full suites.

- **2026-12-22 18:16 UTC: NUMBER-BOX-ACCEPTS-OWN-UNIT is ready for audit.** Full suite 22,086 tests, 0 fail, 2 skipped; three emulator suites pass; first load grows by 0.5 KB, within the baseline.
  - Live Challenge is on its last shard. The labels patch's gates have started.

- **2026-12-22 18:11 UTC: the unit patch does not overlap the new-courses lane's two grader patches.** I read both, code and notes, and ran all three together. Its note says what each covers.
  - The unit patch and Live Challenge have each passed 3 of 4 shards.
  - The section "For the options-shuffle lane" is below. It corrects one count: the right option is first in 577 boxes, not 551.

- **2026-12-22 17:42 UTC: LIVE-CHALLENGE-LEVEL-NOT-ASKED does not collide with the game design.** Its note now says how the two meet. One thing the clock repair must know: the clock has to be read from the version drawn, not from the family, because in 57 families the two can now differ in DOK.
  - The unit patch and Live Challenge have each passed 2 of 4 shards.

- **2026-12-22 17:16 UTC: every patch meets the new writing standard.** Main is now `4d3a1e29f`. I applied all eight in order and ran `tests/platform/writingStandard.test.mjs` after each: exit 0, 12 of 12, every time. No text comes on or off its list. Trees with everything before them: keys `e6442fdb5`, sentence `e0b410689`, labels `20e17b11f`, Live Challenge `2d3d0a11b`, SIMILAR-PROBLEM `dbb29e3c5`, regression `2d3d333c5`, secure test `b83a4be4d`, unit patch `e21f00cd4`.
  - The unit patch has passed shard 1 of 4 on its own tree, `92bb5fe8a`.

- **2026-12-22 16:57 UTC: PATH-BANK-KEYS-WRONG-EVERY-VERSION is frozen: the audit's TAKE is confirmed on the final cut** (sha256 `a2b9b75d…fdf70af`). The audit also ran the release note's search: it found both old copies, neither new one and neither corrected one, and it writes nothing.
  - `PATH-BANK-KEYS-RELEASE-NOTE-SENTENCE.patch` adds the one sentence the audit asked for. Documents only; ledger exit 0 against its parent and against main. Everything else stacks on it, with no file changed.

- **2026-12-22 16:56 UTC: the stack is recut in the lead's order**, on main `53cb8403c`: keys, PATH-BANK-DOMAIN-RANGE-LABELS-NAME-THE-LETTER (new, two labels), LIVE-CHALLENGE-LEVEL-NOT-ASKED; and keys, labels, SIMILAR-PROBLEM, regression. Ledger exit 0 on each. Their full suites are running or waiting; the unit patch's too.
  - **New finding, nothing changed:** when a question gives each box its own options, the server never shuffles them. In all 984 such boxes the right one is always in the same place, and in 577 it is first (corrected; I first wrote 551).

- **2026-12-22 16:50 UTC: PATH-BANK-KEYS-WRONG-EVERY-VERSION is ready for audit.** Every gate passes; full suite 22,085 tests, 0 fail, 2 skipped.
  - **LIVE-CHALLENGE-LEVEL-NOT-ASKED is on hold.** Two existing tests fail with it. One found a real gap that is already on main: two boxes in one question need the letters t and V, which the phone keypad they check does not offer. The other read the wrong list of options. See the patch's section in `slice-patches/README.md`.
  - The owner's order for the break: keys, Live Challenge, the unit patch, the secure test, then SIMILAR-PROBLEM (2 of 4 shards passed, paused) and the regression patch. The unit patch's gates are running.

- **2026-12-22 15:57 UTC: NUMBER-BOX-ACCEPTS-OWN-UNIT (Q154) is cut on main `53cb8403c`, not ready.** The integrator gave the go-ahead for `functions/shared/fieldUnits.mjs`. In the real editor all 125 boxes now take their own unit (38 on main), and the two-unit labels still refuse the other word. Its full suite runs after the four patches ahead of it.
  - LIVE-CHALLENGE-LEVEL-NOT-ASKED may go to audit when its gates end. It lands after the integrator's teacher-boundary slice 1b, which changes the same file.

- **2026-12-22 15:49 UTC: the unit-box list is written, and one figure is corrected.** `content-quality-findings-check/unit-box-list.out.txt` has all 125 boxes. 77 refuse their own unit, not 82: the other five already take it. Ten more take it as plain text but refuse it as the editor sends it. NUMBER-BOX-ACCEPTS-OWN-UNIT is on hold; nothing is cut.
  - LIVE-CHALLENGE-LEVEL-NOT-ASKED waits for the integrator's word on `functions/testCycleFunctions.js`.
  - First of four suite shards passed on the keys recut and on SIMILAR-PROBLEM.

- **2026-12-22 15:37 UTC: LIVE-CHALLENGE-LEVEL-NOT-ASKED is built, saved in `slice-patches/`, not ready.** Its emulator tests pass (198 of 198); its full suite is still to run. It needs the owner's yes: 52 families can now give a harder (DOK 3) version, and those rounds run at least 90 seconds.
  - Tool questions checked for the built-in sample fault: 164 versions in the Path banks and secure tests, none has it.
  - NUMBER-BOX-ACCEPTS-OWN-UNIT (Q154): the file list has gone to the lead. Nothing is cut.

- **2026-12-22 15:24 UTC: new cuts on main `d542afea7`; their full suites are running.**
  - `PATH-BANK-KEYS-WRONG-EVERY-VERSION`: the audit said TAKE to all four repairs in the first cut. Recut with `familyVersion` raised, as the integrator decided, and a release note.
  - An assignment that already holds one of the two ASVAB questions (M90, M91) keeps the old key after the release. The release note has a read-only search for the owner and the repair.
  - `SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION`, then `PATH-BANK-REGRESSION-TOLERANCE.stacked-on-keys` on top of it and the keys. The old regression cut is superseded.
  - `SECURE-TEST-FACTORED-FORM-ACCEPTED` is the only secure-test cut and has passed every gate. The one with no denominator is withdrawn: the owner said no (Q161).
  - Next: LIVE-CHALLENGE-LEVEL-NOT-ASKED (hold released), then the file list for NUMBER-BOX-ACCEPTS-OWN-UNIT (Q154).

- **2026-12-22 15:19 UTC: where each December 22 patch stands.** All apply unchanged on main `c874fbe1d`.
  - Ready for audit: `PATH-BANK-KEYS-WRONG-EVERY-VERSION` (tree `d36ba417b`) and the default `SECURE-TEST-FACTORED-FORM-ACCEPTED` (tree `1fae16845`). The default's full suite: exit 0, 22,058 tests, 0 fail, 2 skipped.
  - Not ready: `SECURE-TEST-FACTORED-FORM-ACCEPTED.with-no-denominator` (tree `9331b5c9a`). Its full suite was stopped at a time limit and is running again in four shards.
  - Not ready: `SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION`, saved here while its shards run. Ledger, lint, build and first load exit 0.
  - HOLD: both cuts of `PATH-BANK-REGRESSION-TOLERANCE`. They go on top of the patch above, and their full suites come next.

- **2026-12-22 14:03 UTC: HOLD both cuts of `PATH-BANK-REGRESSION-TOLERANCE`.** The full platform suite found an existing test that fails with the patch: `supportFamily_dataAndModels.test.mjs`.
  - It is a false match, 49/10 found inside 2349/107, and main has it on other draws. The patch still cannot open with a red test.
  - An 11-line repair in `src/` works in a scratch copy. It is outside the patch's allowed files and waits for a ruling. See HOLD in `slice-patches/README.md`.
  - The first run stopped at its time limit with 20,526 passed and that 1 failed; a full run has started again. The stacked cut's suite never ran.
  - The keys patch is not affected: its full suite passed. The default secure-test cut has passed lint, build, first load and four emulator suites; its full suite is running, and the alternative's gates come after it.

- **2026-12-22 13:13 UTC: the secure-test patch is now two files, as the lead ruled.** They replace the one at `da1dbd167`.
  - `SECURE-TEST-FACTORED-FORM-ACCEPTED.patch` is the default: only answers over a denominator. It fixes 52 versions; the 27 with no denominator stay refused, and a test pins that.
  - `SECURE-TEST-FACTORED-FORM-ACCEPTED.with-no-denominator.patch` fixes all 79 and needs the owner to change the ruling of 19 November for this Test.
  - Correction: the 92 in the entry below counted 13 versions that main already marks right.
  - Ledger exit 0 on both. The other gates are still running; results to follow here.

- **2026-12-22 13:01 UTC: `SECURE-TEST-FACTORED-FORM-ACCEPTED.patch` is ready for audit.** Data only, on main `0bf98dfbd`; details in `slice-patches/README.md`.
  - The unit test now takes 9(1 + √3)/2 beside (9 + 9√3)/2: 92 versions in two families. 2,264 factored spellings right, 1,888 wrong answers still wrong. Ledger exit 0; four emulator suites pass; the full platform suite is still running.
  - For the owner: 27 of the 92 versions have no denominator, such as 2(1 + √3). The ruling of 19 November calls that a product still to multiply out.
  - **LIVE-CHALLENGE-LEVEL-NOT-ASKED is stopped, not built.** A round open during the deploy could be graded against another version, and two versions would reach students as unanswerable. Waiting for a ruling.
  - Both Path bank patches also check out on `0bf98dfbd`: ledger exit 0, and their two emulator suites pass.

- **2026-12-22 12:45 UTC: both Path bank patches are ready for audit.** In `slice-patches/`, not applied; details in its README.
  - `PATH-BANK-KEYS-WRONG-EVERY-VERSION.patch` corrects M1, M12, M90 and M91. `PATH-BANK-REGRESSION-TOLERANCE.patch` covers the four regression families (M47); it marks more strictly: detail with the owner. Each stands alone on main. If the keys patch lands first, take `PATH-BANK-REGRESSION-TOLERANCE.stacked-on-keys.patch`.
  - Both tests are red on main and green with the fix, and all 20 mutations were caught. Switch ledger: exit 0 on all three heads; bank content does need rows. First load does not change.
  - Full platform suite: exit 0 on the keys patch (22,057 tests, 0 fail). **Still running** on the two regression heads; result to follow here.
  - To decide: whether the ASVAB release name should move (it is a constant in code, not touched), and whether to raise `familyVersion` (not required by the rule).
  - Publish when no Live Challenge is running: it draws the question again from the live bank when it grades.

### 2026-12-22T11:43Z: ROW 43 AND THE MY MATH PATH BANKS checked

- **Row 43: DIFFERENT.** True, and in two more questions, but points can be typed, and typed points are marked right.
- **Banks, M1 to M100: 99 CONFIRMED, 1 DIFFERENT** (M33: the #879 guard holds it on My Math Path; Live Challenge still marks it wrong).
- **New fault, not in the review:** Live Challenge always issues the lowest-level version of a family (180 of 187), because "no level" is read as level 0 (`pathQuestionGeneration.mjs:598`).
- Read-only: nothing but documents changed.

### 2026-12-22T11:35Z: SECURE UNIT TEST (row T1) checked

- **DIFFERENT: true and wider.** The server refuses a whole number kept in front in 210 of 210 versions of three families; the review had 102 in two.
- A data-only repair works: accepted answers on the families. None of 1,170 wrong answers became right.
- Corrected in the same report: rows 9 and 14 can also be repaired with accepted answers, and rxh-cw-6 is not part of row 9.

### 2026-12-22T11:32Z: DONE, CONTENT-QUALITY CHECK, all 41 BLOCKER rows

- Report: `content-quality-findings-check.md`. **27 CONFIRMED, 13 DIFFERENT, 1 REFUTED**, on main `89f122214`.
- Refuted: row 31. The editor turns the typed word "infinity" into ∞, and the answer is right.
- Wider than stated in rows 21 to 41: 26 and 27 (also the DOL3 reviews), 29, 35, 39.
- Read-only: no question, grader or lesson was changed.

### 2026-12-22T11:27Z: CONTENT-QUALITY CHECK, rows 1 to 20 of the 41 BLOCKER rows

- Report: `content-quality-findings-check.md`; scripts and outputs in the folder of the same name.
- **12 CONFIRMED, 8 DIFFERENT, 0 REFUTED.** Every reported input was reproduced on the screen's grader and the server's, on main `dc3ce3280` and again on `89f122214`.
- New: the math editor rewrites unit words ("months", "minutes", "seconds", "inches", "miles") as they are typed, so they are refused even in boxes that take that unit.
- Read-only: no question, grader or lesson was changed. Rows 21 to 41 follow.

### 2026-12-22T02:06Z: DELIVERED, SERVER-KEY-FORM-CHECK re-cut on LEDGER-FILING-68A1347 (`5ec10f9da`)

- **Recorded:** #879 (the shape guard) merged at 01:20 UTC on 22 Dec; main is `68a1347a1`. The integrator ruled that the next ledger filing merges before this cut.
- **The base.** `LEDGER-FILING-68A1347.patch` (sha256 `0585c96e…a969`, as given), applied to `68a1347a1` with `git am --committer-date-is-author-date`, gives the same commit, `5ec10f9da`, and tree `34a8fc623`.
- **The row: `slice-patches/SERVER-KEY-FORM-CHECK.on-5ec10f9da.patch`.**
  - **Head:** `dbb81291a` (branch `work/server-key-on-5ec10f9da`, 1 commit, not pushed). **Tree:** `fcfc978bbf97b40da11181f53d09a16140b0e351`; the patch gives it in a separate index.
  - **sha256:** `b8c45a2420d7a4450d8a2a0bfa6ebc87cd20e4cb5231e3843fd91d399436279d`.
  - **Size:** 19 files, +6,365/−1.
- **Against the taken cut (sha256 `90c3140b…8510`), three files differ, all ledger records.** The filing deleted each; each is remade with only this cut's rows, in key order, with the same keys, boxes and text:
  - `functions/authoringFunctions.js.json`: 7 rows;
  - `functions/shared/answerFormGrading.mjs.json`: 1 row;
  - `src/platform/grading/gradingContract.js.json`: 1 row.
- **Everything outside `docs/plans/switch-ledger/` is byte-identical to the taken cut,** index lines included.
- **Ledger,** `node scripts/switch-ledger.mjs --base 5ec10f9da`: exit 0, and exit 0 with `--check`. 6 files, 14 hunks, and no "ON THE BASE" notes.
- **Checks:** lint exit 0; focused platform tests 230 passed, 0 failed; the two server-key emulator files 21 passed, 0 failed.
- **Main since `09b0271d9`** (#874 to #878) changes Live Challenge screens, Solver Race and student-deletion batching. No file of this cut is among them.
- **Not run here:** the full gates (builds, the full platform suite, the whole boundaries and isolation suites). The lanes lead runs them.

### 2026-12-21T22:02Z: DELIVERED, SERVER-KEY-FORM-CHECK recut on main `09b0271d9` + the shape guard; #862 and #866 audited

**Recorded (the lanes lead, 20:41 UTC).** On `ac7449653`, the lead's full run passed for the pair:
- the shape guard's ledger exit 0, and the server-key ledger `--base` exit 0;
- lint, the builds, the first load within baseline;
- boundaries 101/101, isolation 5/5, platform 21,789 passed and 0 failed.

The integrator accepted the two as cuts 3 and 4 of its order. Since then main has moved three times: #867, #866, and #862 at 20:32 UTC. Main is now `09b0271d9281757a3d7f59d4f1fd5f1f524a7c13` (tree `b1eb76fef`).

**1. The shape guard on `09b0271d9`.** `FORM-AND-PATH-SHAPE-GUARD.after-filing.patch` applies unchanged.
- Local head `515a5efd8` (branch `work/pair-on-09b0271d9`, not pushed), tree `037ee028d`: the lanes lead's tree.

**2. The row: `slice-patches/SERVER-KEY-FORM-CHECK.on-09b0271d9.patch`.**
- **Base:** `515a5efd8` (tree `037ee028d`). **Head:** `3b27cf41a` (branch `work/server-key-on-09b0271d9`, 2 commits). **Tree:** `2f8662e80`.
- **sha256:** `90c3140b930b1db8ee09632fa0adf88a01fcfe2f9c1bedf9d86990489c838510`.
- **Size:** 19 files, +6,360/−2. Applied in a separate index, it gives exactly that tree.
- **Why it no longer applied as it was:** #862 changed `functions/authoringFunctions.js`, so the plain patch's context no longer matched. With `git apply --3way` the code merged with no conflict. Only the record `docs/plans/switch-ledger/functions/authoringFunctions.js.json` conflicted, with #862's rows. That record is taken as on main, and this cut's seven rows are added back: the same keys and the same boxes and text, with only their positions moved.
- **Code byte-identical (item 4):**
  - Outside `authoringFunctions.js` and the ledger, the diff equals the old after-filing patch's, index lines included.
  - In `authoringFunctions.js`, the lines this cut adds and removes are identical, in order. The hunk compare flags no code hunk; only the record differs.
- **Ledger,** `--check --base 515a5efd8` (the shape guard): **exit 0**, 6 files, 14 hunks, every hunk boxed and none gone. 224 "ON THE BASE" notes: main's 135 unfiled rows plus the shape guard's own 89.

**3. What #862 changed in `authoringFunctions.js`, against the gate (item 1).**
- 57 lines added and 3 removed, all in the AI authoring path: AI spend metering (`assertAiAllowed`, `reserveAiSpend`, `settleAiSpend` from `lib/aiSpend.js`) inside `runAssignmentAiRequest`, which only `authorAssignmentWithAI` and `repairAssignmentQuestionWithAI` call. Two audit records no longer keep the teacher's email.
- Those two callables return content to the browser. They write only usage, spend and audit records, never a question.
- None of the four callables changed. The order of checks in each is as before:
  - `commitTeacherQuestionRepair`: `withCallerDistrict` → `requireTeacher` → the key-form check's load → `districtStampFor` → the transaction → the key-form refusal → first write.
  - `commitFullAssignmentRepair` and `createAssignmentContentVersion`: the same, with `requireRepairAuthority`.
  - `seedPathQuestionBank`: `requireRootAdmin` → the check's load and the bank read → the `answer_form_key` rejection → the all-or-nothing return → `districtStampFor` → first write.
- #862 adds no new caller of the save helpers (`prepareCommit`, `buildTeacherRepairPlan`, `processPathSeedImport`). `lib/assignmentAi.js` only exports `requestOpenAi` as well.

**4. The new save paths of lesson import (item 2): no fifth door today.**
- **The callables** (`functions/lessonImportFunctions.js`): `startLessonImport`, `draftAssignmentFromLesson`, `discardLessonImport`, and `purgeExpiredLessonImports` (scheduled).
- **What they write:**
  - `aiLessonImports` (`lib/lessonImportStore.js`, `lib/lessonDraftRun.js`): the import, its status, and the draft;
  - the AI spend ledger (`lib/aiSpend.js`);
  - the uploaded file in Storage.
- **Nothing writes an assignment, a lesson question or the Path bank.** The file's own words: "It saves, publishes and assigns nothing"; "Nothing here saves, publishes or assigns an assignment". A search of these files for writes to `assignments` or `pathQuestionBank` finds none.
- **What a draft is:** rows stored on the import, `{ index, sourcePage, actions, prompt, fields: { equation, equations, answer, note }, status, reason, engine }`.
  - The model's answer is held to a strict schema (`lessonDraftSchema`, `additionalProperties: false`) with exactly those fields. A draft row cannot carry `answerForm`, `answerFields` or `responseFields`, so no row is a box that asks for a form.
  - `aiLessonImports` is closed to the browser (`firestore.rules`: `allow read, write: if false`).
  - Nothing in `src/` calls these callables yet.
- **Typed keys written, and whether the check covers each:**
  - the draft's `answer` field (`aiLessonImports/{id}.draft.rows[].fields.answer`): **not covered, and needs no form check today.** It is a draft, not a question a student is given, and has no form setting.
- **The switch:** `aiLessonImport` (`functions/shared/districtServerFeatures.mjs`), checked by `requireDistrictFeature("aiLessonImport", …)`. **It is off for every district** until the owner turns it on in that district's record (`lessonImportFunctions.js`). The platform's AI kill switch (`assertAiAllowed`) sits behind it too.
- **Proposed, nothing built:** the next slice will turn a draft into a lesson or assignment. If that write goes through Pre-Flight and Create in the browser, it is already guarded (Create waits for the form rule, and `ensurePreflightAnswerForms` runs). If it is a new server write, it must call `answerFormKeyGate` before its first write, the same as the four callables. That would be a fifth door, and it should be named in that slice's audit.
- **`lessonKeyChecks.mjs` against `answerFormKeyCheck.mjs`: neither duplicates nor contradicts the other.**
  - `lessonKeyChecks` judges a drafted key's **value**: it substitutes the key into the equation or system, and leaves anything it cannot judge "unchecked". It has no notion of form, and its `readNumber` accepts a decimal or a fraction alike.
  - `answerFormKeyCheck` judges only the **form** a key is written in, for a box that asks for one, and never its value.
  - They complement each other. A future box made from a draft with `answerForm: 'fraction'` and a decimal key would pass `lessonKeyChecks` and be refused by the form check, which is correct.

**5. The shape guard against #862 and #866 (item 3): nothing draws a form box the guard does not see.**
- **#866 (calculator technique trainings):**
  - It adds the `calculatorTechnique` tool, its grader (`serverGrading/tools/calculatorTechnique.mjs`, graded through `toolGraders`, not the ordinary dispatch), and a Pre-Flight audit (`calculatorTechniquePreflight.js`).
  - The compiler builds such an item from its own `calculatorTechnique` config. Its work is `{ answer, techniqueRecord }`, with no `answerFields` and no `responseFields`.
  - None of its files mention `answerForm`.
  - Its switch, `CALCULATOR_TECHNIQUES` in `learningDesignSwitches.mjs`, is `false`. The Pre-Flight audit and the compiler branch run only with it on.
  - The guard's boxes (answerFields and responseFields with the setting) are untouched by it.
- **#862:** it adds no screen and no field kind; its only `src/` change is `App.jsx`.
- **#867 (student view 1b):** frame and layout files only.

**6. Gates on both heads on `09b0271d9`, all green.** Functions dependencies were reinstalled (`npm ci` in `functions/`, for #862's `pdfjs-dist`).

| Check | Shape guard `515a5efd8` | Server-key check `3b27cf41a` |
| --- | --- | --- |
| Lint | 0 errors | 0 errors |
| Switch ledger | `--base 09b0271d9`: exit 0 (24 files, 89 hunks) | `--base 515a5efd8`: exit 0 (6 files, 14 hunks) |
| "ON THE BASE" notes | 135: main's unfiled rows from #862, #864, #866, #867 | 224: the same 135 plus the shape guard's 89 |
| `build`, `build:firebase`, budget | pass | pass |
| Boundaries | 80 passed | 101 passed |
| Isolation | 5 passed | 5 passed |
| `test:platform` | 5,530 / 5,697 / 5,334 / 5,425 = 21,986, 0 failed | 5,401 / 5,569 / 5,534 / 5,494 = 21,998, 0 failed |
| Release `--verify` | matches: still `course-path-v2-ae29536d56d74986` | matches |

- **First load against main `09b0271d9`, built the same way:** with names normalised, identical on every page (signIn 135,690, studentHome 703,048, teacherHome 814,398). Raw is the same except `graphing`'s −1, the known import reorder.
- **The server-key head against the shape guard:** raw and normalised identical on every page.
- **The working tree** is clean after the builds and the gates.

### 2026-12-21T16:53Z: Both after-filing variants hold on #868's head (main `c451f27ec` with #864, #865); verdicts recorded

**Verdicts (the lanes lead, 16:45 UTC).**
- FORM-AND-PATH-SHAPE-GUARD and SERVER-KEY-FORM-CHECK (stacked) are both **READY rows**: audit TAKE, plus the lead's rebuilds and runs.
- Both after-filing variants were audited **TAKE** at 14:24 UTC.

**Main moved.** #865 and #864 (R5-PRE, district claim pre-work) merged; main is `c451f27ec1bf1a0a81fcde3cc6d143cdc4362b54`. The next to land is #868, the switch-ledger filing: head `9899965b3`, tree `616132513`, which contains `c451f27ec`.

**Trees confirmed.** On #868's head both variants apply cleanly with `git apply --index`, and give the lead's trees:
- `64cf439f2` for the shape guard;
- `df611de18` with the server-key check on top.

**#864 and #865 against the cuts.**
- Neither changes a file either cut touches. Main's 18 changed files are:
  - #864: `accountsFunctions.js`, `gradingFunctions.js`, `testCycleFunctions.js`, `lib/districtStamp.js`, `shared/districtTenancy.mjs`, with their records and notes;
  - #865: `callableIsolation/touchCounter.mjs`;
  - both: tests.
- `authoringFunctions.js`, `mathPathFunctions.js` and the repair libraries are untouched.
- #864 reaches the four callables only through `districtStampFor`, which they already called. The change: a request with no district yet gets an identity stamp instead of an error, and a new `beforeSignIn` option exists, which none of these callables pass.
- #864 adds no `refuseUnissuedDistrict` call to them.
- **Order in each callable, unchanged:**
  - `commitTeacherQuestionRepair`: `withCallerDistrict` → `requireTeacher` → the key-form check's load (`answerFormCheckOrRefuse`) → `districtStampFor` → the transaction → the key-form refusal → first write.
  - `commitFullAssignmentRepair` and `createAssignmentContentVersion`: the same, with `requireRepairAuthority` in place of `requireTeacher`.
  - `seedPathQuestionBank`: `withCallerDistrict` → `requireRootAdmin` → the check's load and the bank read → the `answer_form_key` rejection → the all-or-nothing return → `districtStampFor` → first write.
  - A district refusal still comes after the check's load. Both refusals come before any write.

**Runs on #868's head with both variants.**
- **Release:** `build-course-path-release-v2.mjs --verify` matches; still `course-path-v2-ae29536d56d74986`.
- **Ledger, shape guard,** `--check --base 9899965b3`: exit 0, 24 files, 89 hunks. 20 "ON THE BASE" notes, all #864's live rows: `accountsFunctions.js` 7, `lib/districtStamp.js` 8, `gradingFunctions.js` 2, `testCycleFunctions.js` 2, `districtTenancy.mjs` 1. #865 has none, because it changed only a test file.
- **Ledger, server-key,** `--check --base` the shape guard: exit 0, 6 files, 14 hunks. 109 notes: #864's same 20, plus the shape guard's own 89.
- **Lint:** 0 errors.
- **Focused tests:** 207 passed, 0 failed (the path-release, answer-form, shape-guard, typed-entry, switch-ledger and first-load-workspace files).
- **Emulator suites:** `test:callable-boundaries` 101 passed; `test:callable-isolation` 5 passed.
- **Holds:** no recut.

### 2026-12-21T13:55Z: DELIVERED, the after-filing variants of both cuts (LEDGER-FILING-32DB785)

- **Recorded:** the lanes lead's rebuild of `SERVER-KEY-FORM-CHECK.stacked` gives tree `0970d5e0b`, with the stacked ledger exit 0, switchLedger 14/14 and lint 0. The audit is reading the delta.
- **The base.** `LEDGER-FILING-32DB785.patch` (from `claude/lane-integrator-housekeeping` @ `cf79917be`, sha256 `9ca4671f…f592`, which matches), applied to main `32db78572`.
  - It gives tree `9dd043fc8df9`, the filing's own tree.
  - The filing's commit `e24d981f7` is not published, so the base here is a local commit with that tree (`0d6aa8c74`, branch `work/after-filing-base`, not pushed).
  - On that base the three records the pair modifies are deleted, as stated.
- **The current patches are kept unchanged beside these.** Which lands first is the integrator's call.

**1. `slice-patches/FORM-AND-PATH-SHAPE-GUARD.after-filing.patch`**
- **Base:** main `32db78572` + the filing (tree `9dd043fc8`). **Head:** `11ddf520b` (branch `work/pair-after-filing`, 3 commits). **Tree:** `e2697d165`.
- **sha256:** `edd3bbbc41fb52fdfd55c4e6c91449a24b78f3cf0c35a5a4056e865f87d064af`.
- **Size:** 80 files, +1,955/−136. Applied in a separate index, it gives exactly that tree.
- **Outside `docs/plans/switch-ledger/`, byte-identical to `FORM-AND-PATH-SHAPE-GUARD.on-main.patch`,** index lines included: the two diffs compare equal byte for byte.
- **The three records the filing deletes are ADDED here with only the pair's own rows** (each row as on `f87bf1c19`, main's rows left out):
  - `functions/lib/mathPath.js.json`: 4 rows (a);
  - `src/platform/interaction/answerShapeGuard.js.json`: 6 rows (a);
  - `src/platform/path/pathReleaseManifest.generated.js.json`: 2 rows (c).
- **Every other record** applies as in the on-main patch: all are records the pair adds.
- **Checks:**
  - `node scripts/switch-ledger.mjs --check --base 0d6aa8c74` (the filing commit's tree): **exit 0, ZERO "ON THE BASE" notes**, 24 files, 89 hunks, every hunk boxed;
  - switchLedger 14/14; lint 0 errors;
  - `build-course-path-release-v2.mjs --verify` on this base: "The committed release manifest matches the built-in course content". `course-path-v2-ae29536d56d74986` is still the built release.

**2. `slice-patches/SERVER-KEY-FORM-CHECK.after-filing.patch`**
- **Base:** the variant above, `11ddf520b` (tree `e2697d165`). **Head:** `f670472a1` (branch `work/server-key-after-filing`). **Tree:** `1385da4e1`.
- **sha256:** `73246a1d46176380a4d2e6739d4cc7bae8c52f79fe569fb63410358ec4095caa`.
  - The file is byte-identical to `SERVER-KEY-FORM-CHECK.stacked.patch`.
  - It touches only records the pair adds (`answerFormGrading.mjs.json`, `gradingContract.js.json`), and the filing leaves those in place. So nothing in it differs, outside the ledger or in it.
  - It is kept as its own file under the asked-for name.
- **Size:** 19 files, +6,361/−1. Applied in a separate index, it gives exactly that tree.
- **Checks:**
  - `--check --base 11ddf520b`: **exit 0**, 6 files, 14 hunks, every hunk boxed, none gone;
  - switchLedger 14/14; lint 0 errors.
- **"ON THE BASE": 89 notes, not zero.**
  - All 89 are the shape guard's own rows (its check counts exactly 24 files, 89 hunks), seen from a branch stacked on it. Each says "move to on-main/ with its pull request's other records".
  - They cannot be zero while the shape guard is not on main: moving its rows is its own filing after it lands, not this cut's to carry.
  - Before the filing, the accepted stacked check showed 217 such notes, main's and the parent's. The filing takes away main's, and only the parent's remain.
  - Once the shape guard is on main and filed, this cut's check shows none.

### 2026-12-21T13:23Z: DELIVERED, SERVER-KEY-FORM-CHECK recut for the stacked ledger view

- **Recorded:** the audit took the server-key recut at 12:38 UTC (tree `e605796c3`), and the lanes lead's rebuild matched. One thing kept it from being a ready row: the switch ledger in the stacked view. The lead ruled that a stacked patch's record must pass with `--base` set to its parent.
- **The row.** `slice-patches/SERVER-KEY-FORM-CHECK.stacked.patch`. The older `SERVER-KEY-FORM-CHECK.patch` is kept for the record.
  - **Base:** the shape guard's head `f87bf1c19` (tree `9242f6f9c`, on main `f3156b0b3`; it also applies on `32db78572` + the pair).
  - **Branch:** `work/server-key-on-main`, head `b6e7dd877` (2 commits), tree `0970d5e0b`.
  - **sha256:** `73246a1d46176380a4d2e6739d4cc7bae8c52f79fe569fb63410358ec4095caa`.
  - **Size:** 19 files, +6,361/−1.
  - **Check:** applied with `git apply --binary` in a separate index, it gives exactly that tree.
- **What changed: two ledger records, nothing else.** Every code and test hunk is byte-identical to the old patch: the diff without `docs/plans/switch-ledger/` compares equal, byte for byte, and the hunk compare flags only the two record files.
  - `functions/shared/answerFormGrading.mjs.json`:
    - the parent's record (`a37fcb20`, +1,53 added) is kept exactly as on the shape guard;
    - this cut's hunk in the stacked view (`98d3bf55`, +31,2: the re-export of `answerFormKeysNotInForm`, `answerFormKeysOf`) is boxed (a) with its own text.
  - `src/platform/grading/gradingContract.js.json`:
    - the parent's three records (`0a073850`, `7e4d4175`, `ef46dde2`) are kept as on the shape guard;
    - this cut's hunk (`05894598`, +296,2: the `notInForm` line) is boxed (a) with its own text.
  - The combined-view records (`018ad8eb`, `9da125a9`), which had replaced the parent's, are gone.
- **The two views.**
  - **Stacked, `node scripts/switch-ledger.mjs --check --base f87bf1c19`: exit 0.** 6 files, 14 hunks, "Every hunk has a box, none is unexplained, and none of this branch's recorded hunks is gone."
  - **Against bare main (`--base f3156b0b3`): exit 1, until the shape guard is on main.** It prints:
    - 2 NO BOX: `answerFormGrading.mjs` +1,55 (added) [018ad8eb], and `gradingContract.js` +290,15 [9da125a9];
    - 4 GONE: [98d3bf55], [a37fcb20], [05894598], [0a073850].
  - **Why:** against bare main, the two cuts are one diff. The shape guard's hunk in each of those files and this cut's edit inside it merge into one hunk with a new key, and the separate keys of each record no longer exist. Once the shape guard is on main, the merge base contains it, the view against main is the stacked view, and the check passes (exit 0 above).
- **One patch or two:** I recommend keeping two. The shape guard is already a ready row, taken twice by the audit. This cut is a separate concern (server callables) with its own audit TAKE, and it can be landed or reverted alone. Combining them would change nothing in the code and only hide this ledger effect.
- **Checks on `b6e7dd877`:** lint (0 errors), the six ledger and switch test files (62 passed, 0 failed), and the stacked ledger (exit 0). The code is byte-identical to the patch the audit took (tree `e605796c3`) and that the lanes lead rebuilt, so the earlier gates still hold: boundaries 101, isolation 5, platform 21,703 / 0 failed, first load byte-exact.

### 2026-12-21T12:33Z: Holds on `32db78572` (#857 merged); the pair's recut taken

- **The pair's recut on main: TAKE.** `FORM-AND-PATH-SHAPE-GUARD.on-main.patch`, tree `9242f6f9c`, was taken by the audit at 11:56 UTC; the audit and the lanes lead each reproduced the tree. SERVER-KEY-FORM-CHECK is with the audit now.
- **#857 (Solver Race fixes) merged; main is `32db78572d2947bcaffb4c42465f97160b7b6a2f`. Both patches hold, with no recut.**
  - **Trees:** both apply cleanly with `git apply --index`, and give `19e98a12c` (the pair) and `3b7e104ba` (with the server-key check on top). These are the lanes lead's two trees, confirmed.
  - **What #857 changed:** in `pathToolContracts.mjs` it touches only the `stepAlgebra` contract's `sanitizePublicQuestion`, which now lets two fields through for a Solver Race question. A box that asks for a form is a `responseFields` box on the response contract, which #857 does not touch, and no form box sits in a step-algebra question. Its other files are Solver Race and relation-workspace files; none of them is a file the two patches touch, or a key-in-form path.
  - **The release:** `node scripts/build-course-path-release-v2.mjs --verify` on `32db78572` with the pair: "The committed release manifest matches the built-in course content". The committed release id `course-path-v2-ae29536d56d74986` (content hash `ae29536d…9862`) is still the built one.
  - **Tests, on `32db78572` with both patches:** 156 passed, 0 failed. They are:
    - the path-release files: `pathReleaseIdempotentBuild`, `pathReleaseV2AdminWiring`, `pathReleaseV2Artifact`, `pathReleaseV2Job`, `pathReleaseV2Plan`;
    - the shape-guard and form files: `pathShapeGuard`, `typedEntryGuard`, `typedEntryScreens`, `answerFormRules`, `answerFormLoading`, `answerFormKeyWrites`, `fairAnswerForms`;
    - the server-key file `answerFormKeyCheck`, with the screen-against-server comparison: 0 differences.
  - The server-key emulator files `answerFormKeyServer` and `answerFormKeyServerUnchanged`: 21 passed, 0 failed. The no-answerForm record is still byte-identical.

### 2026-12-21T12:24Z: DELIVERED, recut 2 of 2: SERVER-KEY-FORM-CHECK on the recut pair

**The row.** `slice-patches/SERVER-KEY-FORM-CHECK.patch`. The file is unchanged, for the reason below.
- **Base:** the recut pair's head `f87bf1c19` (tree `9242f6f9c`, on main `f3156b0b3`).
- **Branch:** `work/server-key-on-main`, head `7be81acd8` (1 commit), tree `e605796c3`.
- **sha256:** `c17d6d860a0dc9fb6a85d99651ebcf272363d861db3720125735472abb4cbf99`.
- **Size:** 19 files, +6,361/−3.
- **Check:** applied with `git apply --binary` in a separate index, it gives exactly that tree.

**Against the old patch: it applies unchanged, every hunk, byte for byte, so the sha256 is the same.**
- None of its 19 files changed on main since `b7edad65c`, and none changed in the pair's recut.
- Even the blob ids in the patch's index lines are the same, so a fresh cut has the same bytes.
- Only the base and the tree are new. No second copy of the file is kept.

**Clash checks.**
- **#856, #859, #858 against the four callables and the shared check:**
  - none of the three touches `authoringFunctions.js`, `mathPathFunctions.js`, `fullAssignmentRepair.js`, `teacherQuestionRepair.js`, `questionFamilyInstance.mjs`, `pathQuestionGeneration.mjs` or `pathFirestoreShape.js`;
  - #858 keeps `pathQuestionBank` and the repair collections closed to browser writes, so the callables stay the only writers;
  - #856 and #859 touch no key-in-form code, as with recut 1.
- **Main's seed changes** (algebra1, grade7, grade8) add no answerForm. The bank still has exactly 9 questions with the setting, and 26 boxes across lessons and bank. The screen-against-server comparison still shows 0 differences.
- **The no-answerForm record was made again** on the recut pair (the tree before the check) through the emulators. It is byte-identical to the committed one, reproduces itself, and passes on the new head.

**Gates, all green.**
- Lint, the ledger, `build`, `build:firebase` and the budget.
- `test:callable-boundaries:emulator` 101 passed; `test:callable-isolation:emulator` 5 passed.
- `test:platform`: 5,342, 5,580, 5,330 and 5,451 passed, 0 failed. That is 21,703: the pair's 21,691 plus the 12 new tests.
- **First load against the recut pair:**
  - raw bytes are identical on every page, and gzip with names normalised is identical too;
  - every first-load file differs only in the hash names it references;
  - the rule's lazy chunk is 2,585 → 3,453 raw, as before.

### 2026-12-21T11:24Z: DELIVERED, recut 1 of 2: FORM-AND-PATH-SHAPE-GUARD on main `f3156b0b3`

This answers the lanes lead's message of 10:28 UTC: #852 was merged, and the two cuts are recut on main, in order. From now on, verdicts and deliveries also go into this file.

**The row.** `slice-patches/FORM-AND-PATH-SHAPE-GUARD.on-main.patch`. The old file, cut on #852's head, is kept unchanged for the record.
- **Base:** main `f3156b0b3927023562dc2a7988ade0728235befc`.
- **Branch:** `work/pair-on-main`, head `f87bf1c19` (2 commits), tree `9242f6f9c`.
- **sha256:** `ba06ec7b3a1aa94eb5114e2841f9c49c8d4383ece31cb7a7f3dd3c6a6910da25`.
- **Size:** 80 files, +1,951/−141.
- **Check:** applied with `git apply --binary` in a separate index, it gives exactly that tree.

**Against the old patch (sha256 `221443a2…83f8`, tree `f03d3b0f1`), hunk by hunk.** It was applied with `git apply --3way`. In 76 of the 80 files every hunk changes the same lines as before, and those files apply unchanged. Four files differ:
- **The Path course release** (`functions-path-admin/release/coursePathReleaseV2.manifest.json` hunks 1 and 8, and `src/platform/path/pathReleaseManifest.generated.js`).
  - Main had already moved the release, so these files conflicted. I took main's files and rebuilt the release with `node scripts/build-course-path-release-v2.mjs` on main plus the pair.
  - The release id and content hash are now `course-path-v2-ae29536d56d74986` / `ae29536d…9862`; before, they were `c34e29b6…`. The build stamp (`builtAt`, `gitCommit`) is new.
  - Hunks 2 to 7 are unchanged. The same 9 bank questions and the same 2 source files (`algebra2`, `grade6`) change, with entries identical to the old patch's.
- **Two ledger records** (`answerShapeGuard.js.json` and `pathReleaseManifest.generated.js.json`).
  - With the merge base moved to the new main, five of the pair's hunks got new keys. I gave each its old box and description: four with box (a), and the release hunks with box (c), as before.
  - The release record keeps main's own rows beside ours.
  - The ledger passes. It lists 128 "on the base" entries; those are main's own merged records (#852 and others), not the pair's.

**Clash checks: textual, and semantic.**
- **Files main changed since `b7edad65c` that the pair also touches:** only `l1Exponents.mjs` and its two lesson JSONs. Main's change there (QUESTION-FIXES, #849: question (a) becomes a choice) is in a different question from the pair's (the practice item's fraction box). The release manifests are covered above.
- **#856 (step-algebra special solutions).** It changes `stepAlgebraEquivalence.mjs` and `algebraRelationFoundation.mjs` only. The pair applies the form rule only around `gradeOrdinaryResponse` in the grading dispatch, and the step-algebra graders are a separate branch. No box that asks for a form sits in a step-algebra or relation question (checked over every lesson and seed). #856's diff never mentions answerForm.
- **#859 (typed substitution engine).** It adds `functions/shared/algebra/typedSubstitution.mjs`, which nothing imports yet, so it cannot meet the pair.
- **#858 (goal-setting foundation).** It changes rules, indexes and district code only, with no grading or Pre-Flight code. In the rules matrix, `pathQuestionBank` and the repair collections only move rows; browser writes stay NOBODY.

**Gates, all green.**
- Lint, the ledger, `build`, `build:firebase` (writes no tracked file), and the budget.
- `test:callable-boundaries:emulator` 80 passed; `test:callable-isolation:emulator` 5 passed.
- `test:platform`: 5,440, 5,371, 5,386 and 5,494 passed, 0 failed (21,691).
- **First load against main `f3156b0b3`, built the same way:**
  - with names normalised, it is identical on every page: signIn 135,690, studentHome 703,041, teacherHome 814,391;
  - raw bytes are the same except `graphing`'s −1, the same import reorder as the old cut;
  - lazy chunks: `assignmentV5PreflightModel` +1,995 raw (+856 gzip −9), `LessonPreflightModal` +843 (+182), and the rule's chunk 2,585 (1,325), all as before.

### 2026-12-20T20:53Z: SERVER-KEY-FORM-CHECK taken; the audit's notes; a possible later cut (nothing built); idle

- **`SERVER-KEY-FORM-CHECK.patch` (sha256 `c17d6d86…bf99`, tree `954eb6075`): TAKE, nothing owed** (the lanes lead, 20:09 UTC).
  - The lead's own checks pass: lint, the ledger, both builds, the first load, the platform suite (21,622 passed, 0 failed), callable-boundaries 101 of 101 and callable-isolation 5 of 5.
  - It is a ready row, and this lane does not touch it again.
  - The integrator confirmed the lead's reading of condition (b): a new or changed setting checks every key of the box.
- **The audit's four notes, none owed:**
  1. **Dropping the setting** from a box that also gets a new key is accepted, and the setting is really removed. Nothing asks the teacher to confirm.
  2. **`seedPathQuestionBank`** rejects the offending item by name. One correction to the note as written: this import is all-or-nothing (`processPathSeedImport`, "ALL OR NOTHING"). Any rejected item, this one or any other, means nothing in the package is written; the answer lists every rejection, and the clean items are counted in `wouldAccept`.
  3. **A box carrying both `accepted` and a non-empty `acceptedAnswers`:** the check, like Pre-Flight, reads only `acceptedAnswers`, so the `accepted` list goes unread. The grader reads both. The screen holds back an out-of-form entry, so it never credits anyone.
  4. **In the three repair callables, a Question Family is judged on its preview seat only,** as Pre-Flight judges it.
- **A possible later cut for (3) and (4). Nothing is built.** Each would change the screen and the server together, so that condition (c), screen equal to server, still holds.
  - **(3) Read both accepted lists.**
    - The change: `answerFormKeySlotsOf` in `functions/shared/answerFormKeyCheck.mjs` would read the union of `accepted` and `acceptedAnswers` (slots named per list, so the stored-box comparison still pairs them).
    - What it touches:
      - that function;
      - `answerFormKeyCheck.test.mjs` (a box with both lists, and an unchanged stored key in each);
      - the screen's sentence, if it should name the second list's keys too.
    - Pre-Flight's other key checks (`gradingContract.js` `acceptedValues`) read the same way today. Whether they should also read both is a separate question for the grading-contract owner.
    - Today 0 of the 26 boxes with a form setting (lessons and Path bank) carry both lists. So the cut changes no survey row, and no current content is affected.
  - **(4) Judge a Question Family on several seats.**
    - The change: judge each new or changed key on the same 8 preview seats the pair's lesson test draws (`resolveFamilyPreviewInstance` with index 0 to 7), not seat 0 only.
    - What it touches:
      - on the server, `questionAnswerFormProblems` in `functions/lib/answerFormKeyGate.js`, where the `valuesOf` already takes a list;
      - on the screen, the family branch of `validateQuestionSemantics` (`semanticValidation.js`), or a seat loop for the form check alone in `gradingContract.js`;
      - tests: the screen-against-server comparison on 8 seats, and a family that is in form on seat 0 but not on another.
    - Cost: 8 resolutions per family question with a form box, in Pre-Flight and in the three repair callables. All of it is in lazy code, so the first load is untouched.
    - Today every lesson key is in form on all 8 seats (`answerFormRules.test.mjs`, "the lessons"). So the cut changes no current verdict.
- **Idle** until the lanes lead or the integrator sends more.

### 2026-12-20T19:52Z: DELIVERED, SERVER-KEY-FORM-CHECK, for the lanes lead's audit (grading-adjacent code)

**The row.** `slice-patches/SERVER-KEY-FORM-CHECK.patch`.
- **Base:** the pair's head `5deed0ef9` (tree `f03d3b0f1`).
- **Branch:** `work/server-key-form-check`, head commit `a298cded7`, 5 commits, tree `954eb6075`.
- **sha256:** `c17d6d860a0dc9fb6a85d99651ebcf272363d861db3720125735472abb4cbf99`.
- **Size:** 19 files, +6,361/−3. 4,877 of the added lines are the stored-lesson fixture.
- **Check:** applied with `git apply --binary` in a separate index, it gives exactly that tree.

**What it does.** `commitTeacherQuestionRepair`, `commitFullAssignmentRepair`, `createAssignmentContentVersion` and `seedPathQuestionBank` refuse, before their first write, a NEW or CHANGED key written outside its box's form.
- They use the one function Pre-Flight now shares, `functions/shared/answerFormKeyCheck.mjs`.
- A stored key resent unchanged is never refused, unless the box's setting itself is new or changed. That is the lead's ruling, isolated in `answerFormSettingIsNew`.
- A check that will not load refuses the call: "Nothing was changed: …".
- No switch.

**Proof.** The README section, `slice-patches/README.md`, covers each of the integrator's (a) to (f) and the lead's conditions. In short:
- **Screen against server:** 0 differences, over every lesson and Path bank key, as written and with keys out of form.
- **The pair's screens are untouched:** Pre-Flight's sentences, the survey (22,853 rows) and the probe are byte-identical to the pair's.
- **No answerForm in the call:** answers, writes and reads are identical to `5deed0ef9` on the emulators.
- **Refused calls:** each refused call writes nothing, per callable on the emulators.
- **Mutations:** 16 tried, all red.
- **Manifest:** unchanged, 272 functions.
- **First load:** identical.

**Gates, all green.** Lint, the ledger, both builds, the budget, `test:callable-boundaries` (101), `test:callable-isolation` (5), and `test:platform` (21,622 passed, 0 failed).

### 2026-12-20T18:08Z: RECEIVED, the pair taken; a new job, SERVER-KEY-FORM-CHECK, plan sent, waiting for the go

- **`FORM-AND-PATH-SHAPE-GUARD.patch` (sha256 `221443a2…83f8`, tree `f03d3b0f1`): TAKE, nothing owed** (the lanes lead, 17:19 UTC). Its own checks pass: lint, ledger, both builds, first load within baseline, and the platform suite with 21,610 passed and 0 failed. It is a ready row on the lead's board, and this lane does not touch it again.
- **New job.** The integrator ruled YES (its lead page, 18:03 UTC) on the four server callables this lane reported: `commitTeacherQuestionRepair`, `commitFullAssignmentRepair`, `createAssignmentContentVersion` and `seedPathQuestionBank`.
  - The fix is cut here as its own patch, `SERVER-KEY-FORM-CHECK`, on top of the pair (`5deed0ef9`, tree `f03d3b0f1`).
  - The conditions (a) to (f) and the lead's extra checks are in the lead's message.
  - The plan has gone to the lead. No code is written until the go.

### 2026-12-20T17:13Z: DELIVERED, the pair with the lanes lead's audit of the final recut (TAKE WITH ONE CHANGE) made

**The row.** `FORM-AND-PATH-SHAPE-GUARD.patch`.
- **Base:** #852's head `b7edad65c` (also applies to `4eb095344`).
- **Branch:** head commit `5deed0ef9` (three new commits on `224109447`, no rebase), tree `f03d3b0f1`.
- **sha256:** `221443a2a8315fea8f9132d2797cb59e391af038ffbc43c3117589224a6d83f8`.
- **Size:** 80 files, +1,953/−141, 31 commits.
- **Check:** applied with `git apply --binary` in a separate index, it gives exactly that tree on both bases.

**1. The Question Editor's Save.** `saveQuestionEditor` calls `await ensurePreflightAnswerForms(candidateV5)` before it builds the model.
- Where a box asks for a form, the rule is loaded and a key outside its form is refused by name.
- If the import fails, the save is refused, and the editor shows: "Nothing was saved: MathMaster could not load the check for answer keys written in a set form. Try saving again."
- With no form box, nothing is imported and the save is as on `b7edad65c`.
- Tests: `tests/platform/answerFormKeyWrites.test.mjs` runs the real Save through Vite, in fresh module states.
  - The rule is not loaded before the call, and a bad key is refused with nothing written.
  - Good keys save.
  - A failed import gives the exact message, and nothing is written.
  - A form-free assignment saves, with 0 imports requested.

**2. Every path that writes or accepts answer keys.** A table in `slice-patches/README.md` gives path, file:line, whether the check runs, and how.
- **Guarded now, with tests:** Create's final check, the setup update, a Teacher Question Review repair and a Full Assignment Audit repair.
- **Duplicate** copies already-accepted keys and is not changed, as the audit asked.
- **For the lanes lead, not changed: four server callables take teacher keys with no key-in-form check.** They need the integrator's go-ahead.
  - `commitTeacherQuestionRepair` (`functions/authoringFunctions.js:1304`, type catalog only);
  - `commitFullAssignmentRepair` (`:354`);
  - `createAssignmentContentVersion` (`:1553`);
  - the root-admin `seedPathQuestionBank` (`functions/mathPathFunctions.js:377`).

**3. The surviving mutation is red.** The screen's gate takes its status from `settlePreflightAnswerForms()`: 'ready' only when `preflightAnswerFormsLoaded()` is true. A `Promise.resolve()` loader gives 'failed'. 12 mutations were tried, all red.

**What ran, all green.**
- lint and the ledger; `build` and `build:firebase`; the budget.
- The four shards: 5,291, 5,486, 5,612 and 5,221 passed, 0 failed. That is 21,610, the earlier 21,604 plus the 6 new tests.
- First load, names normalised: identical on every page (135,690; 703,041; 814,391).
  - A static import in the repair screen had cost +3 gzip. It is replaced by `loadRepairAnswerForms` in `questionRepairImport.js`.

**Browser run of the Question Editor path** at `5deed0ef9` (`slice-patches/form-gate-browser-runs/question-editor-*`). The rule's chunk was not requested before Save.
- With the bad key `5+1-9i`, Save was refused, the key was named, and the stored assignment was unchanged.
- With the rule's chunk failing, the plain message was shown, and the stored assignment was unchanged.
- With good keys, the save went through.

**Not rerun:** acceptance, parity, famver and the emulator suites. No grading or content changed, and they passed at `8929d288b`.

### 2026-12-20T16:16Z: DELIVERED, the pair with the lanes lead's footer ruling, for the audit of the whole delta since `7777c931`

**The row.** `FORM-AND-PATH-SHAPE-GUARD.patch`.
- **Base:** #852's head `b7edad65c` (also applies to `4eb095344`).
- **Branch:** head commit `224109447` (one new commit on `bd08b5fcc`), tree `bd986abb6`.
- **sha256:** `2bd3f0abb9bd1814da9e3463643f1e49c0d921a07318693d581d45da20488214`.
- **Size:** 66 files, +1,635/−134, 28 commits.
- **Check:** applied with `git apply --binary` in a separate index, it gives exactly that tree on both bases.

**The change.** While the form gate holds Create back, the footer's ready line says the gate's line in place of "Ready to create": "Still checking the answer keys…", or the failed-load error with Retry. Once the rule is in with good keys, it says "Ready to create" as today. Where no box asks for a form, the footer renders as on `b7edad65c`.
- Tests: `answerFormLoading.test.mjs`, the three gate states for a form assignment and the form-free one in every state, plus update mode. Mutation-checked: 5 of 5 red.

**What ran, all green.**
- `answerFormLoading` and the Pre-Flight tests; lint; the ledger; `build` and `build:firebase`; the budget;
- the full four shards (`gradingContract.js` is shared): 5,352, 5,653, 5,156 and 5,443 passed, 0 failed;
- first load, names normalised: identical on every page; raw the same except `graphing`'s −1;
- lazy chunks: `assignmentV5PreflightModel` +1,411 raw (+630 gzip), `LessonPreflightModal` +872 raw (+217 gzip).

**Browser runs redone** at `224109447` (`slice-patches/form-gate-browser-runs/`, `driver-output.txt` and screenshots). The rule held: "Still checking the answer keys…", then "Ready to create" at 7.1 s. Failed: the error with Retry, then "Ready to create". Late with a bad key: the key error, and Create disabled.

**Not rerun:** acceptance, parity, famver and the three emulator suites. They read no Pre-Flight screen code, and they passed at `8929d288b`.


### 2026-12-20T15:37Z: DELIVERED, the pair with the audit's one change (Create waits for the form rule), for the lanes lead's audit

**The row.** `FORM-AND-PATH-SHAPE-GUARD.patch`.
- **Base:** #852's head `b7edad65c` (also applies to `4eb095344`).
- **Branch:** `work/form-and-path-guard`, head commit `bd08b5fcc`, tree `2bd2d5a26`.
- **sha256:** `1a2bf361dba0b645d816b6e91c8e8d8d0a9e40954fd7e9a04a597540707d0c45`.
- **Size:** 66 files, +1,594/−132, 27 commits.
- **What it builds on:** new commits on `c871abdc0` (no rebase): `f96f8c2c8` (the gate), `8929d288b` (ledger and notes), `bd08b5fcc` (one blank line at the end of the notes).
- **Check:** applied with `git apply --binary` in a separate index, it gives exactly that tree on both bases.

**The change.** Create (`canCreate`) now waits for the form rule whenever any box in the assignment asks for a form.
- While the rule loads: "Still checking the answer keys…".
- On a failed import: "The answer keys could not be checked: the check did not load. Try again." with a Retry; Create stays blocked.
- Once the rule is in: a key outside its form is an error by name.
- An assignment with no such box: unchanged.
- Tests: `answerFormLoading.test.mjs`, "Create waits for the form rule…" and "The Pre-Flight screen…". The five cases asked for are each mutation-checked red.

**Browser runs** (the production-built teacher harness, the rule chunk held or failed by the browser): `slice-patches/form-gate-browser-runs/` (`driver-output.txt` and six screenshots).
- Held 6 s: checking, then enabled.
- Failing, then allowed: error and Retry, then enabled.
- Arriving late with a key outside its form: checking, then the error, and Create blocked.

**Re-run.**
- The 12 intended verdict changes are still exactly those 12, row for row.
- First load, names normalised: student 703,041 and teacher 814,391 gzip, both the same as `b7edad65c`. Raw is the same except `graphing`'s −1.
- Lazy chunks: `assignmentV5PreflightModel` +1,185 raw (+521 gzip), `LessonPreflightModal` +756 raw (+211 gzip), and the rule's chunk 2,585 raw (1,294 gzip).

**Gates at `8929d288b`, all green.**
- lint, builds, budget;
- shards 5,352, 5,652, 5,156 and 5,443 passed, 0 failed;
- acceptance 0; parity identical to CHECKER-FIXES; famver; ledger;
- 14/14, 80/80, 664/664.

`bd08b5fcc` removes only one blank line in a notes file; at it, the ledger passes and the patch applies cleanly.

**README sentence (item 6).** Other callers of `validateQuestionGradingContracts` (`semanticValidation.js`) get the key-in-form check only if Pre-Flight has already loaded the rule in that tab. Pre-Flight is the gate.

**Noted, not changed.** The footer's existing readiness line still says "Ready to create" beside a Create that the form gate holds back. That line is shared by every assignment, so it is left as on `b7edad65c`.


### 2026-12-20T14:04Z: DELIVERED, the pair with the audit's items (a) to (f), for the lanes lead's audit

**The row.** `FORM-AND-PATH-SHAPE-GUARD.patch`, the one to take.
- **Base:** #852's head `b7edad65c` (also applies to `4eb095344`).
- **Branch:** `work/form-and-path-guard`, head commit `c871abdc0`, tree `289dd267d`.
- **sha256:** `7777c93106d59398b36654e6d5d99a90ab9b15df12f1439c722b2249599acbee`.
- **Size:** 66 files, +1,480/−131, 24 commits.
- **Check:** applied with `git apply --binary` in a separate index, it gives exactly that tree on both bases.

**What ran, all green.**
- lint, `build`, `build:firebase` and the budget;
- four shards: 5,352, 5,650, 5,156 and 5,443 passed, 0 failed;
- acceptance: 0 false negatives;
- parity: identical to CHECKER-FIXES's;
- famver (reads `answerForm`) and the ledger pass;
- 14/14, 80/80 and 664/664;
- no tracked file written.

An earlier gate run at `7d53611e8` failed `algebra1Dol5Review` and `newAssignmentRulesPreflight` (Pre-Flight's first try). `01e53ae1b` fixes both; neither test is changed.

**First load.** Against `b7edad65c`, built the same way, with names normalised:
- gzip is the same on every page: signIn 135,690, studentHome 703,041, teacherHome 814,391;
- raw bytes are the same except `graphing`'s −1 (an import reorder);
- teacher-side (lazy): `assignmentV5PreflightModel` +797 raw (+372 gzip), `LessonPreflightModal` +150 raw (+43 gzip).

**The audit's items, all yes.**
- **(a)** `ff00d57f6`; test `pathShapeGuard.test.mjs` "a Path number box is not held…".
- **(b)** `5073300e2` and `01e53ae1b`; tests `answerFormRules.test.mjs` "Pre-Flight, with the form rule loaded teacher-side…" and `answerFormLoading.test.mjs` "Pre-Flight reads a box's keys against its form once the rule is in…".
- **(c)** `5073300e2`; the wiring test in `answerFormLoading.test.mjs`.
- **(d)** `5073300e2`; `answerFormLoading.test.mjs` "before the rule is in…". The no-answerForm path returns the same object.
- **(e)** README: three existing test files change (typedEntryScreens, responseInspectorReasons, familyVersionBumpCheck).
- **(f)** `5073300e2`; `answerFormRules.test.mjs` "…: the lessons", on eight real seats.

Every one is mutation-checked red.

**Not run:** a browser check of the Pre-Flight screen's re-run (its wiring is source-tested and mutation-checked); the browser check of the loading hold was run on the earlier cut.

### 2026-12-20T12:48Z: the pair cut at `d3d8f7a3f` was IN HAND for the audit's items (b) to (f) (done above)

**Who rules.** The lanes lead (`session_01L3q7PSFDwqr47go616HEWT`) rules and audits. The integrator (`session_01CM3eFmViZa1oFVoRnsQaUK`) alone merges and reads this branch. Every delivery goes to both: by message to the lanes lead, and in full here.

**What the recut must answer**, with where it stands:
- **The audit's verdict on the combined cut at `c3db58b24`** (sha256 `475eaf90…af63`): TAKE WITH CHANGES. Six items:
  - **(a)** Path number branch removed. **Yes**: `f146307ca` (pair `ff00d57f6`); test `pathShapeGuard.test.mjs` "a Path number box is not held…".
  - **(b)** Pre-Flight's key-in-form check put back by a teacher-side dynamic import; teacherHome first load not grown; test + mutation. **Not yet: being built.**
  - **(c)** Secure test (navigationMode): "As it stands it cannot be marked right." not appended to the loading sentence; test + mutation. **Not yet.**
  - **(d)** While loading, isCorrect not reported true beside isComplete false. **Not yet.**
  - **(e)** README names both changed existing tests (typedEntryScreens and responseInspectorReasons). **Not yet.**
  - **(f)** Lesson key test with real seats and draws, not every slot filled with 7. **Not yet.**
- **The 08:00 ruling (PATH-SHAPE-GUARD):** the expression branch only on the Path; write up the lesson number-box mismatch. **Done** in `f146307ca` and pair `e0724794f`.
- **The 08:08 rulings (FORM-RULES):** (1) i-first spellings; (2) the sentence by what is lacking; (3) the 12 changes as 5 + 6 + 1; (4) no lowest-terms rule, noted; (5) family-version check reads `answerForm`; (6) release notes. **All done** in `90636c288` (pair `8d3baa3cf`, `05441704f`).

**The last delivered cut** (to be replaced once (b) to (f) are in):
- `FORM-AND-PATH-SHAPE-GUARD.patch` on #852's head `b7edad65c`: commit `e0724794f`, tree `d90f1f27e`, sha256 `f1fbbe6aefc19534dcd0dcb2853fca70565e6545dc4518a48ac821939cfcb5d6`.
- Full gates green.
- First load: with names normalised, the same gzip on every page.

**Questions for the owner**, with my recommendation:
1. **Lesson number boxes.** 1,003 of 1,013 (49 lessons) hold `x = key` with "Write only the number…" while the lesson server would credit it. No try is lost. *Recommendation:* keep it as a teaching rule ("write only the number") on lessons; it costs no try. Fix the screen and the server to agree later, if the owner wants `x = 3` credited.
2. **Simplest form.** On the 6 DOL5 boxes whose prompt says "a fraction in simplest form", an unreduced fraction (`-14/6`, `6/50`) is right, as on main. *Recommendation:* leave it for now; if the owner wants it, add a later setting, "simplest form", on those 6 boxes.
3. **The 17 boxes that carry the setting on the prompt alone.** 17 of the 26 boxes carry it because of the prompt, not their own label (√(−4) =, x =, Slope, Answer). *Recommendation:* keep them. Each prompt asks for the form in words ("simplify it using i", "write it as a fraction"), and the screen says why before a try is spent.

## What ran

- `node scripts/survey-answer-checker.mjs --out <new dir>` loaded:
  - every Path bank for 9 courses, 3 draws per generated family;
  - both Test Cycle banks;
  - every lesson in `teacher-import-jsons`, 2 seats;
  - 144 Solver Race rounds and 124 Graph the Line rounds.

  That is 16,673 items in all. 980 questions have a typed equation, inequality or expression box, or a plotted answer, and they received **22,853 graded answers** from the real graders, in about 25 seconds.
- The integrator's page (`docs/plans/2026-12-19-equation-box-and-plotted-answers-grading-check.md` on `claude/district-platform-phase2`): every RAN row was re-run on main and reproduces. Seven places where it is wrong or incomplete are listed in the report.
- What MathLive 0.110 sends for `<`, `<=` and a trailing full stop was checked in headless Chromium. `\lt` cannot be typed, so **B3 was dropped**.
- `tests/platform/answerCheckerSurveyScript.test.mjs` proves three things:
  - the script loads no firebase, and the guard is shown to fire;
  - it refuses an existing `--out`;
  - it writes only its four files and leaves the working tree untouched.

  A mutation of the script that loads `firebase-admin` turned the test red.

## Numbers

Each count is probable fault / teacher / intended.

| Behaviour | Count |
| --- | --- |
| B1 | 5 / 4 / 483 |
| B2 | 835 / 0 / 0 (one checker behaviour) |
| B3 | dropped |
| B4 | 0 / 2 / 0 |
| B5 | 8 / 3 / 0 |
| B6 | 0 / 25 / 22 |
| B7 | 0 / 14 / 39 |
| B8 | 28 / 2 / 0 (by kind: 4 lines and 24 typed numbers are probable faults; 13 point tasks are a teacher's call) |
| B9 | 3 / 0 / 0 |

90 questions have a finding other than the full stop: 44 with a probable fault, 46 for a teacher.

## The audit's corrections (second version)

1. B5: `rfh-cw-11` is a probable fault.
2. B8: point neighbours moved to a teacher's call, and typed numbers marked low impact. The audit's "18 / 12" rested on the first version's breakdown, which counted one example per question; by kind it is 4 / 24 / 13.
3. B2 is described as one checker behaviour. The 37 skipped typed fields (31 families) are now probed; one fifth-root key is listed by id.
4. Limits: the 80 Path tool families never graded, and the skipped fields.
5. The audit's extra findings were re-run and added, and the wrong reason on 7.10A reverse-total was fixed.
6. The script installs `operatorLoadGuard.mjs` first and loads by static imports only. `operatorLoadGuard.test.mjs` and `operatorToolsOneOpener.test.mjs` #16 and #17 pass. No list and no guard was changed.
7. Added "For the owner: what to decide" at the top of the report.

## Not checked

- Firestore-only content: teacher assignments, Live Challenge imports, CCMR hydrations, Test Cycle blueprints.
- Lesson graph tools: 35 Graphing, 30 Graph Analysis and 194 systems items.
- 80 Path tool families: data modeling 31, systems 30, interval number line 11, Step Algebra outside Solver Race 5, relation mapping 3.
- One typed key, on a test.
- The rush modes.
- `drafts/district-dol2`.
- The uncompiled Test Cycle fallback.
- Anything rendered in a browser beyond the MathLive check.

## In flight

Nothing. FORM-RULES (recut), PATH-SHAPE-GUARD and the two together are built and waiting for the audit.

## Fix patches (the owner's Q30a to Q30e)

They are in `slice-patches/`; the rows are in `slice-patches/README.md`.

- **`CHECKER-FIXES.patch`**, third cut on `48dc73cc1` (after #848), head `4eb095344`, tree `5a958a5ae`. It is open as pull request #852 (head `b7edad65c`, the same tree). The code is the second cut's; the ledger is written again and four #848 cases are added. Full gates and the survey re-run are green.
- **`QUESTION-FIXES.patch`** on `0d9823305`, head `8c9bb09a7`, merged as #849. It also applies cleanly on `48dc73cc1`, giving tree `15dedf5d5`. Three Q30d questions, and the expanded cubic of a fourth, are left as on `main` (the integrator's decision).
- **`FORM-RULES.patch`** (Q51, Q52), on #852's head `b7edad65c`, head `90636c288`, tree `096afcb43`.
  - Two field settings: `complexStandardForm` (11 boxes) and `fraction` (15 boxes).
  - Nothing is added to the first load.
  - The audit's six rulings are folded in: i-first spellings accepted; the sentence chosen by what is missing; the 12 changes listed correctly; no lowest-terms rule; the family-version check reads `answerForm`; release notes.
- **`PATH-SHAPE-GUARD.patch`** (Q53), head `f146307ca`, tree `1f2cd38f8`. The expression box only, as the audit asked; a Path number box is not held.
- **`FORM-AND-PATH-SHAPE-GUARD.patch`**, the two together on `b7edad65c`, head `e0724794f`, tree `d90f1f27e`: the one to take.

All three wait for the audit, then the owner.

**Regenerating the verdict file**, for the housekeeping lane's before/after:

1. Run `node scripts/survey-answer-checker.mjs --out <new dir>` in each checkout. The script and its `scripts/lib/answerCheckerSurvey/` are on this branch; copy them into the other checkout as untracked files.
2. Compare the two `rows.jsonl` files on the key (surface, source, family, variant, draw, field, probe, value).
3. Any row whose `verdict` differs is a change. The patch's own list is `slice-patches/CHECKER-FIXES-verdict-changes.jsonl`.

**An incident, repaired.** A local run of `scripts/run-ci-plan-locally.mjs` in a worktree whose `functions/node_modules` was a symlink ran `npm --prefix functions ci` through the link, and emptied this checkout's `functions/node_modules`. It was reinstalled with `npm ci --ignore-scripts`. No reported gate used the emptied folder: patch 1's gates had finished, and patch 2's ran on its own copy.
