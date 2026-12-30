# Audit, track 15, the exams: SAT hints

30 December 2026. The lane's third cut, `ebfd89b93` on `claude/lane-t15-hints-exams`. Base `3c48a26ae7e4`, tree `b2ba46937cc0`.

## Verdicts

| Patch | sha256 | Tree after, rebuilt here | Verdict |
| --- | --- | --- | --- |
| 1, first 40 | `31b07f99d04f` | `642c8ea2e6ed` | **TAKE** |
| 2, next 41 | `99e70f2be95a` | `57c03f63d360` | **TAKE** |
| 3, next 43 | `6e76493ea1f0` | `a823c6996ae9` | **TAKE** |
| 4, last 42 | `9070b7d54642` | `56d82838ac6c` | **TAKE** |
| 5, six tables | `d229e1ef90fc` | `fcd91a4720c1` | **TAKE** |
| 6, one feedback line | `a5089ffd6b0c` | `c2beb725c8d9` | **TAKE** |

No change is owed.

**The whole unit suite.** On patches 1 to 5 (`fcd91a4720c1`) the lane ran it: 27,746 tests, 27,744 pass, none fail, 2 skipped. The two skip themselves without the emulator, and are not this lane's. With patch 6 on top (`c2beb725c8d9`) the lane ran it again: 27,747 tests, 27,745 pass, none fail, the same 2 skipped. That is one test more, the one patch 6 adds. **All six are READY from my side.**

**The count against the base.** Nobody ran the whole suite on the bare base, so I worked it out. `tests/tools` holds 2,165 tests (run here). These patches add 16. That leaves 25,565 for `tests/platform` on the base. The maintenance lane's run of `tests/platform`, less its own 6 new tests, gives the same 25,565. So no test is missing.

What moved between the cuts:

- **First to second:** the nine hints below, with their versions, digests, one lesson's version number and the `NOT_AGAIN` list; and the README line for patch 5.
- **Second to third:** two lines of `tests/platform/fixtures/module2SupportSurfaces.json`. It held the old hint of `dol2r-pr-11`, so `practiceLikeThisPolynomials.test.mjs` was red from patch 3 on. It is green now, and the test itself was not touched. 19 test files on the third cut: 239 of 239, none skipped. Ledger 0.

The two "Change" sections below are the first reading, of `71d8e90c9`.

## Change 1: nine hints

Each suggestion was tried on 200 draws: neither guard finds an answer in it, it is inside the length limits, and no other SAT question has it.

**Three point a student to a wrong answer.** I gave that answer to the server's own grading function: refused in 60 of 60 draws, each.

| Question | Patch | Fault | Suggested |
| --- | --- | --- | --- |
| `A2_3F_challenge_2_challenge-two-boundary-max` | 3 | "Must stay under each of them": the limits are "at most", and the answer is on the limit in 400 of 400 draws. "Under" gives one too few. | Work out both limits at this x. Which one stops y first? |
| `A2_5D_same-base-equation` | 3 | "How many times do you multiply the base by itself": 2·2·2 is two multiplications, and the answer is 3. | Write the right side as a product of the base only. How many factors is that? |
| `A2_7E_cube_parameter` | 4 | "What constant is left?" is -k. The question asks for k. | Multiply out the right side. Which part of the left side must match its constant? |

**Six give the last step**, by the rule the lane used on other hints.

| Question | Patch | Fault | Suggested |
| --- | --- | --- | --- |
| `A2_3F_3_boundary-intersection-x` | 3 | "Set the right sides equal" is what the lane took out of `A_3F_1`. | What is the same for both lines where they cross? Write that with the two rules. |
| `A_3G_5_graph-solution-context` | 2 | The same, and "solve". | What is the same for both models at that week? Write it as an equation in x. |
| `A_7B_challenge_challenge-coefficient-from-roots` | 2 | "The x terms add to make b." | Write a factor for each zero and multiply them out. Where does b come from? |
| `A_9B_recover-initial-from-output` | 3 | "What number times that gives the output?" The twin `A_9C_initial-from-later-value` lost this step. | Put in the input and its output. What does the power come to? |
| `A_9E_5_constant-ratio-model` | 3 | "Do that once more." | Compare each output with the one before it. What is it multiplied by? |
| `native_rru_1_ratio-scale` | 4 | "Do the same to A." | Which ingredient do you know in both the ratio and the mixture? Compare its two numbers. |

Add all nine to the test's `NOT_AGAIN` list.

**Worth a look, not owed.** Four state the fact the question turns on, and leave the student to use it:

- `A2_2A_cubic-interval-maximum`: "This graph always rises."
- `A2_2A_reciprocal-positive-interval-minimum`: "A larger bottom number makes a smaller fraction."
- `native_inf_ch1_compare-interval-margins`: "Half the width of the interval."
- `A2_7D_challenge_factor_parameter_cubic`: "Set the result to zero."

## Change 2: say how patch 5 is joined

The mended `rebuild.mjs` (`aa029d5e5`) refuses patch 5, with the four or on top of them, because a prompt changes. It is right to. The README does not say what to do instead. Here I boxed its records by hand, and the ledger came to 0.

## The lane's three questions

- **The four lesson files:** they change only in the hint and version of the questions named in the README.
- **The pinned values:** the digests move only for families whose hint, version or prompt moved, and the two version numbers are right.
- **A hint that repeats a step the question states:** good as it is. "Observed minus predicted" and "how many more" give nothing away.

## What was checked

- **By hand, before a hint or a key was opened:** two draws of each of the 166 families. All 332 answers agree with the keys. For one I had the reduced fraction, and the server takes it too.
- Then each hint was read against its question. Things the hints take for granted were tried on 400 draws, for 18 families: which way a change goes, that a limit is a whole number, that a constant is never 0, and others. Only the three above fail. The rest I judged by reading the question's fixed wording.
- **The banks:** both copies are the same. Patches 1 to 4 change only `supportHints` and `familyVersion`, in 18, 10, 15 and 12 families, each one version up. Patch 5 changes only the prompt and version of six. Each new prompt is the old one with `\hline` taken out.
- **Drafts:** they agree with the bank wherever these patches touch them. 20 other draft prompts differ from the bank, and did on the base too.
- **Assignments:** the server's own function gives the same table for all six, before and after.
- **My breaks:** nine. Eight turn a test red, each for its own reason: answer in a hint, copied hint, too long, no hint, a second hint, an old hint back, `\hline` back, an unknown command. The ninth, "Divide the mass by the volume", stays green, as expected: only a reader catches it.
- **`rebuild.mjs` on patches 1 to 4:** 55 families, 110 records on the second cut, release `course-path-v2-65a44afd38ab611f`, ledger 0. All as the lane says. With patch 5 boxed as the README says, still 0.
- **The pinned digests** (counted on the first cut): 83 values move, and every one belongs to a family these patches change. None is added or taken away.
- Lint: no error.

- **521 near test files** on the second cut, rebuilt: 6,086 tests, 6,085 pass, none skipped. The one red is the record above, mended in the third cut.
- **Sealed rig, "proved".** All 55 hints and the six tables, at phone (390) and laptop (1366) width, in a copy of the student's hint box: nothing too wide, no stray marks, no page error. MathLive marks an error in all six old tables and in none of the six new ones.
- No file under `src/` changes, and the release files do not move.

## Patch 6, at `758c3603e`

It mends the feedback line named under "Seen on the way". Patches 1 to 5 are the same bytes.

- **What moves:** that one line and its version, in both banks and both drafts; two digests; one new test; a note. The old sentence is nowhere else in the repository.
- **The new line:** "Both angles share an arc, but they are not the same size. Check how you compared them." True for every draw, and it does not say "twice".
- **The exception** for `A2_6L_product-structure-parameter`: accepted. "Keep the product or proportional relationship consistent" says neither which one it is nor what to do.
- **My breaks of the new test:** three, all red: the old line back, no lines at all, the exception taken out.
- **Ledger:** 0 in one step from `9c9f13f819e7`, boxed by hand: 55 hints, 60 versions, 6 prompts, this one line.
- **Tests:** 270 near files, 3,336 of 3,336, none skipped.

## Asked by the lanes lead, on the final tree `fcd91a4720c1`

- **Switch ledger: 0,** by the repository's own `scripts/switch-ledger.mjs`, in one step from `9c9f13f819e7`. The base is 0 that way too. The first ledger runs above were from `3c48a26ae` and used the lane's `rebuild.mjs`; this one used neither. I ran the repository's own builders one by one and boxed the hunks by hand, on a private copy.
- **What the boxes hold:** 121 changed places in the bank: 55 hints, 60 versions (one question is in both sets) and 6 prompts of patch 5. Nothing else. The release identity does not move. Under `src/`, `functions/` and `functions-path-admin/`, the bank is the only file that changes.
- **For whoever joins:** in the ledger's record, 23 older notes on "familyVersion" lines are replaced, because identical lines share a key. No record is lost.
- **A signed-in student, a second miss.** On the sealed rig ("proved"), at 1366 and 390: the final bank was published with the app's own administrator functions, a made-up student signed in, opened Digital SAT practice for A.5B, and the server chose the questions. On `A_5B_4_minimum_context`, version 4, the first miss brought no hint, in the reply or on screen. The second brought the button and the new hint, word for word. No page error, no sideways scroll.
- **One thing was set by hand there:** the coverage record, as the next section says.

## Seen on the way, not this track's

- **Exam practice reads "not available" after coverage is rebuilt, on the emulators.** `rebuildStoredPathCoverage` keeps only course questions before it counts the exam ones, so each exam shows 0 of its questions, and the student's Start button stays off. With the exam questions counted, by the app's own `buildCoverageIndex`, the button works. The same filter is on `main`. What production shows cannot be told from here.
- **One feedback line gives back what a new hint took out.** After a miss on `native_circles_ch1_central-inscribed-algebra` the question's own `attemptFeedback` says "A central angle is twice an inscribed angle that intercepts the same arc." I read this line for the 55 changed questions only; the others give no step away.

## Not run

The whole unit suite (the lane ran it; `tests/tools` was run here too), the build, the first-load figures, CI's browser jobs and the emulator suites.
