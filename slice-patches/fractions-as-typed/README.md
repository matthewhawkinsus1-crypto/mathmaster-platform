# Fractions as students type them (track 16): two fixes that go ahead of the rest, and a third

The integrator brought 01 and 02 forward; 03 is what 02 needs to help every student. **Not applied anywhere. Each of the three has every run asked of it:** see "Runs". 02 and 03 wait for the owner's yes. No switch, no question changes, nothing to publish.

**On `main` `39d45ba78f`** (2 January) the same files apply unchanged: trees `18b8c128dbdb`, `ce27ebae9ea3`, `4119b03feab4`. Ledger as ONE merge: passes. Closest tests 2,689, 0 fail. For Monday's line: `on-monday-a709300a41d6/`.

**Base:** `main` `666581f983f9`, tree `0d5191cb13bc`. `git apply --index`, in order.

**On `main` `39c9edb0c258`** (tree `64c2a6711931`, 31 December) the same files apply unchanged. Trees after 01, 02 and 03: `a37caccaa745`, `b3b124affdb1`, `615c71011d1e`; the ledger passes for the
three as ONE merge. Closest tests: 2,892, 0 fail. The whole suite and the browser jobs were not run again there.

**On `main` `06614a7ee2e2`** (tree `20e7f785377b`) the same files apply unchanged. Trees after 01, 02 and 03: `4b742314c2e3`, `b7afd7b60a1e`, `126d43480b32`; ledger 0 on each. The merge
between the two touches no file of these. Closest tests on the last: 1,037, 0 fail.

| File | sha256 | Tree after | Waits for |
| --- | --- | --- | --- |
| `01-A-FRACTION-AS-THE-EDITOR-WRITES-IT` | `0e2dc06006da245e9861f87dfa89eb9dc29aa7bbe8add9b03f080695fb03a1ff` | `80a2922d6945` | the merge and the release, each the owner's yes by number. Audit one: TAKE |
| `02-A-MIXED-NUMBER-IN-BRACKETS` | `1784638c8336f522a6f2e39e15f598f980428a9d7e65adc1800bcbedf02b6b50` | `de8da716f5e6` | the owner's yes to the change; then the merge and the release. Audit one: TAKE for the code |
| `03-A-MIXED-NUMBER-TYPED-INSIDE-BRACKETS` | `4b4b0fbfecd013f23edd7d13075d04d2f438fbdba07486881ce21a78ff24bc48` | `bb47a016c9ef` | the owner's yes to the change; then the merge and the release. Audit one: TAKE on `d542b28950ba`; since then three more cases in the browser test, no code |

01 is the same file as `02c` in `slice-patches/unworked-answers/`. 02 replaces that folder's `09` (`bc6b31807409`, withdrawn): the same readings, cut to stand on 01 alone,
with less code.

## 01

Where a box asks for a fraction, the entry is held back with a sentence, without using a try, if it is not one. The math editor's own spelling of a fraction of single
digits (`2\frac12`), and a fraction in its brackets, were held back too, though right. Both are now read. It reaches only boxes that carry the fraction or the
complex-number setting. A mixed number in brackets stays held back, because no grader reads one: 02 changes that.

## 02

`(2 1/2)` was marked wrong in lessons, on My Math Path and on Tests, though `2 1/2` and `(5/2)` are right. The two readers of a mixed number now read past one pair of
brackets, a sign before them or in them. Where an improper fraction is asked for, it is refused as without the brackets. No mark already given is read again.

| Made-up entries, every bank and lesson, against `main` | |
| --- | ---: |
| entries | 1,990 |
| from wrong to right | 956 |
| from right to wrong, among these | 0 |
| My Math Path questions, boxes reached | 58, 65 |
| lesson questions, boxes reached | 67, 99 |
| Test questions, boxes reached | 1, 3 |

**Some other made-up entries do go from right to wrong:** ones that pass on `main` only because the brackets make the grader misread the number. Each is wrong without its
brackets today. None is a right answer. How many is with the owner.

**Who is not helped yet:** a student who types the mixed number inside brackets with the space bar. The answer box changes that entry before it is sent, with 02 or without. 03 mends
the box. 02 helps where the fraction key is used, and in a plain text box. A fraction box still holds back a mixed number whose minus
sign stands before the brackets; no try is lost.

On an earlier cut of the same readings, 960 bracketed entries were each marked exactly as the same number without its brackets.

## 03

In the math box, a space inside brackets leaves them. So `(2 1/2)`, typed with the space bar, was built as a broken fraction. The box now remembers a space typed after a whole number at
the end of a bracket. When digits and a slash follow, the fraction is built inside the bracket. Anything else typed after the space goes where it always went. The same in
square brackets, in a point, and in a root typed as `sqrt(` or `cbrt(`, where the digits ran together instead: `sqrt(2 1/2)` was the root of 21/2. (Withdrawn: `c6cef8d67369`, which
did not reach roots and square brackets.)

- **Failing first:** typed into the real math editor behind the shared rig's seal, bracketed mixed numbers were broken on the tree of 02. With 03 all are right, and every other case of
  `tests/browser/mathEntryContract.mjs` holds as before: 172 cases, 0 fail (run again on 31 December in the right fonts). Three of them go red when the step that takes the digits back in is switched off.
- **Closest tests:** 50 files that read the box or its helper, and the ledger's test, 512, 0 fail. **Broken on purpose:** 11 of 11. **Ledger** 0. **Lint** 0.
- **First load:** +15 on the student's and the teacher's Home from `main`, with 01 and 02 in; 03 by itself adds nothing.
- **It reaches** every math box, but only when those keys are typed. The questions whose answer can be such a number are those in 02's table. **It touches** `src/MathInput.jsx` and
  `src/platform/math/typedFractionEntry.js`. **Left as on `main`:** a mixed number in a bracketed
  exponent, two spaces instead of one, a click or an arrow key between the space and the slash, the on-screen keypad's own slash key.

## Runs

03's closest tests, broken-on-purpose runs and first load are in its own section.

| | 01 | 02 | 03 |
| --- | --- | --- | --- |
| Closest tests | 409, 0 fail | 508, 0 fail, before the code was slimmed; its own two test files again after | above |
| Ledger from main (`--base 23f5bdcca`) | 0 | 0 | 0 |
| Lint | 0 | 0 | 0 |
| Failing test first | not run apart | 2 of its first 4 tests red without the change | above |
| Broken on purpose | seen, in the runs of the larger stack | 8 of 8 | above |
| First load, sign-in / student Home / teacher Home, change in gzip bytes from `main` | +1 / +1 / 0 | 0 / +16 / +16 | above |
| Whole unit suite, on `666581f983f9` | 25,067 tests, 25,065 pass, 0 fail, 2 skipped | 25,072 tests, 25,070 pass, 0 fail, 2 skipped | not run |
| Tools tests, on `666581f983f9` | 2,165, 0 fail | 2,165, 0 fail | not run |
| Whole unit suite, on `06614a7ee2e2` | not run again | 25,074 tests, 25,072 pass, 0 fail, 2 skipped | 25,076 tests, 25,074 pass, 0 fail, 2 skipped |
| Tools tests, on `06614a7ee2e2` | not run again | 2,165, 0 fail | 2,165, 0 fail |
| `test:challenge-finish`, `test:callable-boundaries:emulator` | 869 of 869, 166 of 166 | 870 of 870, 168 of 168, on `06614a7ee2e2` | not run: 03 changes nothing on the server |
| Browser jobs `student-runtime`, `student-runtime-4` | both green | not run alone | both green, with 01 and 02 in |
| Eight more browser jobs, below | not run | not run alone | all green, with 01 and 02 in |

**The eight more,** on tree `126d43480b32`, one at a time behind the shared rig's seal, in CI's fonts: `pass3-student-screens`, `pass3-student-screens-2`, `pass3-secure-screens`, `submit-and-finish`,
`restored-draft-focus`, `pass3-test-cycle-lifecycle`, `pass3-live-challenge-shell`, `radical-step-algebra/solves`. No math font was refused in any log.

**Not run on 02 and 03:** the other 65 of the 75 browser jobs CI plans for the three together (03 touches the math box, which most screens use), and the other emulator suites.

**01's `student-runtime`:** first 13 of 15 commands, `graphPointCheck` timed out and `phoneToolPanelReach` crashed the page while this lane's own leftover servers filled the machine; both green when run again.

**01 seen on a page built for production** from the app's own My Math Path screen, with two real Grade 6 questions issued by the server's code: on `main` a right mixed number is held back and cannot be
checked; with 01 it is sent, and the server's grader marks it right. It is not the whole signed-in app. No browser job of CI opens a box with the fraction setting.

**Not run on 01:** the other 43 of the 45 browser jobs CI plans for it, and the other emulator suites.
