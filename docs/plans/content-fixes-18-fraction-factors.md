# A growth or decay factor as a fraction or to two decimal places, and the off mark

## PR-9: the growth and decay factors

**What a student sees differently:** a student who writes `y = 80(1/2)^t` or `y = 80(0.50)^t` for a value that halves is marked right, where today both are marked wrong. The question on the screen does not change.

**The step that brings it to students:** the next Algebra I and Algebra II question bank publish (`npm run deploy:path-admin`, then publish the Path release). Merging changes nothing for students. That step is the owner's yes.

| Family | Boxes | Example key | Now also right |
|---|---|---|---|
| `mm_A_9C_v2_context-growth-model` | equation | `y=80(1.25)^t` | `y=80(5/4)^t`, `y=80(1+1/4)^t` |
| `mm_A_9C_v2_context-decay-model` | equation | `y=80(0.5)^t` | `y=80(1/2)^t`, `y=80(1-1/2)^t` |
| `mm_A2_5B_v2_growth-explicit-and-recursive` | explicit, recursive | `P_n=1.25P_(n-1)` | `P_n=(5/4)P_(n-1)` |
| `mm_A2_5B_v2_decay-explicit-and-recursive`, both versions | explicit, recursive | `V=800(0.75)^t` | `V=800(3/4)^t` |
| `mm_A2_5B_v2_growth-factor-error-repair` | explicit, recursive | `P=100(1.05)^t` | `P=100(21/20)^t` |

**Why:** the values are equal. In the three Algebra II families the "factor" box beside these already takes `3/4`, so the same page took a number in one box and refused it in the next.

**Proof, through the server's own marking. The test draws each version 16 times:**

| | Before | After |
|---|---|---|
| The key | right every time | right every time |
| The fraction, typed or from the keypad | wrong every time | right every time |
| Two decimal places, such as `0.50` for `0.5` | wrong whenever the key has fewer places | right every time |
| The fraction upside down, the rate alone, the wrong sign, a factor 0.01 too big | wrong every time | wrong every time |

**Planted faults:** the old bank turns all five new tests red. So does accepting the fraction upside down. So does losing the two-decimal form, or accepting a factor 0.01 too big. Losing only the keypad form of the recursive rule turns two red.

**Stored work:** `familyVersion` rises by one on each family. It is a stamp; mastery is kept by standard and family id. No past answer is marked again.

**Still refused, though right:** a fraction not in lowest terms, such as `(50/100)^t`; a decimal with no zero in front, such as `(.5)^t`; and `f(t) =` in place of `y =`. The checker compares these answers piece by piece. That is checker code, raised only.

## PR-10: the off mark for one version

**What a student sees differently:** nothing. No version of any question carries the mark.

**What it does:** a version marked `active: false` is never given to a student, and its family gives exactly the questions it gives today. An import refuses a mark that is not true or false, and a family with every version off.

**Proof:** every school family was drawn with and without an extra version that is off, at seven difficulty targets and three seeds each. Every question was identical. Four planted faults each turn a test red: the mark not read, the version's place in the list lost, a family with all versions off still giving a question, and a mark in quotes let in.

**To turn a version on:** remove the mark, raise `familyVersion`, rebuild the release identity and publish. It is one switch for every district.
