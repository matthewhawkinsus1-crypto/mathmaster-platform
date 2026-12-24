# GRADER-READER-KNOWS-FUNCTIONS-THREE: delivery note

Row 40, the third cut. `2sin(x)` is wrong for `sin(2x)`. It replaces the TWO cut, which audit ten refused. It replaces GRADER-READER-KNOWS-FUNCTIONS and its TESTS patch, which no longer apply. Grading only, no switch. No stored work is regraded.

- **Base:** `46516407da48f0c3459e55d7e631d3d6c32bb38b`, tree `f76dc457bec921e440e02e32854ef63cc532bf4e`: main `498674247` with GRADER-LOG-AFTER-A-LETTER on it. The two land together.
- **Patch:** `slice-patches/GRADER-READER-KNOWS-FUNCTIONS-THREE.patch` (9 commits). `git am` on the base gives the same tree.
- **Head commit:** `d0bf9259ca767ad69efe8fc921db0261f098bb6f`; **tree:** `e78b6aaacecbb1b3d452f8e0495095897723f300`.
- **sha256:** `8148db23a22a82eae4d025ffef78ff7e47d5ecccc842637c533e9cbba21616b7`.

**What was joined by hand:** one import line in `factoredPolynomialExpressionEquivalence.mjs`, and that file's ledger record.

## What changed after audit ten's DO NOT TAKE on the second cut

The audit found right answers made wrong: `Sin x` for `sin(x)`, `sinA` for `sin(A)`. Judging every lost mark by its value found four more kinds. All are mended, each with tests:

| Typed, for | The fault |
|---|---|
| `Sin x`, `LOG 2x`, `sinA` | a name without brackets was read in small letters only |
| `exp x`, `abs 3x`, `x sqrt 3` | these names were read only with brackets |
| `xy sin xy`, `x sin abc` | letters round a name were taken for a word |
| `cos x(2x+1)` for `cos(x)(2x+1)` | a bracket after a bare name was refused |
| `(x+1)xsqrt(2)`, turned round, in a factored answer | a root after a letter was lost |

A power on a number now goes inside a bare name, as it did on a letter: `sin 6^2` is sin(36), no longer sin(6)^2.

## Every changed mark, by value

Main against this cut, through the server's grader. The first set is the 80,000 random answers of the earlier cuts. The second is 50,000 new ones, most typed with capitals and without brackets. The list: `docs/handoffs/lanes/new-courses/row-40-changed-marks.tsv` (typed, key, reader). For the other two readers it leaves out the wrong answers that are now refused.

| | First set | Second set |
|---|---|---|
| **Right to wrong** | **739** | **692** |
| A different value: what the patch is for | 728 | 649 |
| The same value, only because a square is never negative: `abs xn^2` for `abs(x)n^2` | 4 | 3 |
| Can be read two ways: `ln 4ytg(-2t)` for `ln(4yt)g(-2t)` | 6 | 21 |
| Garbled: a name with nothing after it, such as `tSin` for `sin(t)` | 0 | 16 |
| Other: `5log csc^2` for `5log(cs)c^2`, `TAN cos c*n`, `1*4^2^2` | 1 | 3 |
| **Wrong to right** | **666** | **460** |
| The same value | 519 | 341 |
| The same but for a letter's capitals, which main's rule lets pass | 123 | 84 |
| The same when a bracket multiplies the bare name before it | 16 | 26 |
| Not the same by a strict reading, all typed without brackets (below) | 7 | 8 |
| Right only by main's rule that such an f or h is a quantity | 1 | 1 |

**Audit ten judged every row itself.** Of the 1,126 that go from wrong to right: 1,094 the same value, 31 different, 1 it could not read. About 15 of the 31 are counted "the same" above, where something is run on after a bare name: `Xlog x6` for `Xlog(x)6`, `clog 3ns2` for `clog(3ns)2`. Main takes those shapes without the letter in front. It accepts the answers still lost.

**Correction to the refused cut's note:** of its 577, 13 are different by a strict reading, not 8. The audit adds `ln 4cn3exp(…)`, `Xlog x1n`, `Xlog x6`, `log s4`, `clog 3ns2` and `log t51`, and reads `ylog 4sqrt(…)` as the same.

**Not the same by a strict reading.** Main already takes each shape in small letters with no letter in front:

| Typed | Key |
|---|---|
| `ylog 44y`, `(Xlog 62)2` | `ylog(44)y`, `(Xlog(6)2)2` |
| `clog -11x`, `clog -6x` | `clog(-11)x`, `clog(-6)x` |
| `log 1y^2^2`, `csc xn^2^2` and nine like them | `log(1y^2)^2`, `csc(xn^2)^2` |

`h` as a quantity is met only inside a longer key, `cos(5(2x)(43X*x))*sin(3h(yt3))`: alone, `sin(3h yt3)` is refused before and after, as the audit found.

**Still lost:** `abc sin x` for `abcsin(x)`: three letters or more before a bare name are taken for a word, so that `fee cost` stays right for `cost fee`. `abs` as three letters multiplied is now a name: `bsax` is wrong for a key typed `absx`.

**One more, from the audit:** in the two simplest-radical readers `5clog(y)` becomes right for `clog(5y)`, as `5log(y)` already is for `log(5y)`. No committed question meets it.

## Committed questions

All 1,353 committed keys that hold a function, 148,575 comparisons, main against this cut. The only changes in a question's own reader are A2.5C's `common-natural-log-pair`, right to wrong: `nl(4)=t` for `ln(4)=t`. That is the one question the audited note named.

| Check | Result |
|---|---|
| Full platform suite | 22,581 tests: 22,579 pass, 0 fail, 2 skipped (two halves, 11,221 and 11,360), at the head commit above |
| Its own tests and the function-notation tests | 46 pass |
| Planted faults | 12 of 12 red in the mended lines. The 29 of the first cut are in lines that did not change, and were not repeated |
| Switch ledger; lint | exit 0; exit 0 |

**One test was corrected after the first full run of this cut.** It expected the ordinary answer box to take `cos x(2x+1)` for `cos(x)(2x+1)`. Main refuses that there, and so does this patch. Only the two opt-in readers take it, and the test now asks those two. No shipped code changed.
