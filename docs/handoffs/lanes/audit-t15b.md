# Audit, track 15, Algebra II: hints

**Ready since 30 December 2026.** No patch from the Algebra II lane (`claude/lane-t15-hints-algebra-2`) has come yet, so nothing has been judged.

Base used here: `225bf1b91d64`, tree `73912a073639`, the tip of `claude/lane-after-release-set`. (The writer's guide was cut on `ad2e1ba374aa`; only the trial's folder has moved since.)

## Verdicts

None yet.

## What was run

- The shared sealed rig (`8590bdb9345e`) on this base: ended in "proved". Stopped again.
- Thirteen hint and writing test files: 99 tests, 99 pass, none skipped.
- The lane's `check-hints.mjs`: Algebra II is 240 families, 44 too long, 28 flagged, 71 to look at. The same as the lane's table.
- By hand: the first draw of every version of the 71 families, worked from a sheet of my own that shows no hint and no key. Every typed or picked answer agrees with its key. The questions answered only on a graph or in the regression tool have no such key, so they were not compared.

## The bar for the lane: the first audit's five changes

1. By the first audit's count every Algebra II family allows three tries, so its hint can be seen. (Not counted again here.)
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

## Can students see those 12 today?

Asked by the lanes lead. What the files show:

- All 12 are in the course bank of `main` (`69f365799`), word for word, in active families. They have been in every version of the bank looked at since 31 August 2026 (seven). Any course release built from the bank since then holds them.
- By the server's own functions, with three tries, each hint is sent after the second miss, and nothing is sent after the first or third. In a check that allows one try (the diagnose step and the retention check) no hint is sent.
- Which release is published in production cannot be told from the repository.

## Ruled by the lanes lead, 30 December 2026

The lane does these 12 first, as a batch of their own, then the rest of the 71 and the three lesson questions, then reads the other 169 by hand. This audit covers what it changes.

## Not run

No whole suite, build, first-load measure or browser walk of a page: there is no patch yet. The 169 other families and the three lesson questions have not been read.
