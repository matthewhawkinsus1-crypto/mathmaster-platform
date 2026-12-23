# Which ways of writing a right answer are marked right

**Surveyed 23 December 2026 on main `c31cb695c`, read only. Nothing was changed; every row is a proposal.** Asked for by the lanes lead.

**In short:** most forms work. Seven do not. Rows 3 and 4 are faults in the answer box: the student types the right thing and the box builds another. In row 1 the box shows an example it would mark wrong. The rest are choices about marking. The screen and the server never disagreed.

## What was done

- Of 5,110 built-in questions, **1,871 have a box to type in:** 939 in My Math Path, 888 in lessons, 44 in the tests.
- Each box got its own key, plus the forms a careful student might use instead: 56,679 answers in all.
- Each was **typed on a keyboard into the app's own answer box** (27,103 different entries), behind the shared rig. What the box handed over was then marked by the app's own code: the screen's and the server's for lessons, the server's for the rest.
- The box faults below were typed again at 110 ms a key in the app's own question components, with the same result.

## What is marked wrong, ranked

"Likely" is my judgement, not a measurement.

| | What the student types | Questions | Likely | What happens |
| --- | --- | --- | --- | --- |
| 1 | **A set without its braces:** `3, -6, -1` | **60 of 60** (lessons 42, My Math Path 9, tests 9) | High. In lessons the empty box shows `1, 2, 3`, without braces; the braces are only in the sentence above it. 55 of the 60 say "set" or "braces" in the question or label | Marked wrong, no notice. `x = 3 or x = -1` and `3 and -1` too |
| 2 | **A point without its brackets:** `-2, 0` | **39 of 80** | High | Wrong in all 39 in My Math Path and the tests. **Right in all 41 in lessons** |
| 3 | **A full stop after a fraction or a power:** `y=72/x.` | **116** (lessons 75, My Math Path 37, tests 4) | Medium | The stop lands inside the denominator or the exponent, where the rule that forgives one full stop does not look. 15 are held back with a sentence about something else; the rest are marked wrong |
| 4 | **A set with a fraction in it, as the box's own example is written:** `{3, 1/2, -2}` | **8 of 8** (lessons 7, tests 1) | High, for these 8 | The space moves the cursor out of the braces, and the fraction then takes `{3,}1` as its top. Without spaces it still goes wrong when the fraction comes last: a second `}` appears |
| 5 | **"dollars" after an amount:** `7 dollars` | **37 of 78** (My Math Path 34, lessons 3) | Medium | Wrong where only the question names dollars; right where the box's label does. `$7` is right in all 78 |
| 6 | **"percent" after a number:** `12 percent` | **19 of 19** (My Math Path) | Low to medium | `12%` is right in all 19 |
| 7 | **`=>` or `=<` for "or equal":** `x=>4` | **31 of 31** | Low to medium | `=>` turns into an arrow, x ⇒ 4. Marked wrong, no notice |

### Row 4

![The box after typing {3, 1/2, -2}](pictures/set-with-spaces-and-a-fraction.png)

### Row 3

![The box after typing y=72/x and a full stop](pictures/full-stop-in-the-denominator.png)

## A teacher's choice, not a fault

| What the student types | Questions | What happens |
| --- | --- | --- |
| A rounded value for an answer that never ends: `0.33` for 1/3 | 67 | Not accepted: 9 are held with "Write it as a fraction", 58 marked wrong with no word about rounding |
| `0.333...` or `0.3 repeating` | 50 | The same: 7 held, 43 marked wrong |
| "all real numbers" where the key is `(-∞,∞)` | 5 | Wrong. One of the five asks for interval notation by name |
| An interval where the key is an inequality, or the other way round | 52 and 23 | Wrong. Most of these questions name the form they want |
| `12.50$` | 78 | Wrong |
| `0.12` where the box wants a percent, 12 | 19 | Wrong, and it should be |

## What works

Marked right in every question that takes it, except where noted:

- **Money:** `$62.50`, `62.50`, `$62.5`, `$1,250`, `1,250`.
- **Percents:** `12%`, `12 %`. **Units:** the box's own unit after the number (93 questions).
- **Mixed numbers:** `2 1/2`, `5/2` and `2.5`. Boxes that ask for a fraction hold `2 1/2` and `2.5` back and say so (7 and 5 questions).
- **Large numbers:** `12,288` and `1.2288*10^4`.
- **Inequalities:** turned round, with spaces, with ≤ or `<=`; and `a<x and x<b` for `a<x<b`.
- **Points and intervals:** spaces anywhere; `inf`, `infinity`, `oo` and ∞.
- **Endings:** a space before or after; a full stop anywhere but row 3.
- **"No solution":** the one box keyed that way takes `no solution`, `none` and `∅`, but not `there is no solution` or `DNE`.

No built-in question asks for an answer typed in scientific notation, and very few ask for "no solution" or "all real numbers" in words.

## Where the cause is

| Row | File on main `c31cb695c` |
| --- | --- |
| 1 | The empty box's example comes from `describeBoxPlaceholder`, called in `src/MultiAnswerGrader.jsx` |
| 3 | The box keeps a typed `.` inside the fraction or power the cursor is in; `withoutTrailingFullStop` in `functions/shared/typedEntryGuard.mjs` looks only at the end of the whole entry |
| 4 | `src/MathInput.jsx`: a space always means "step out of this group", braces included. `typedFractionEntry.js`: `AFTER_FRACTION_KEY` lists `)` and `]` but not `}` |
| 5 | `functions/shared/fieldUnits.mjs` reads the unit from the label or the field, never from the question |
| 7 | A shortcut in the math editor turns `=>` into an arrow; `=<` stays as typed and is not read as ≤ |

Rows 2 and 6: the cause was not traced.

## What this does not cover

- **Typing on a keyboard only,** not the on-screen keypad and not a phone.
- **Graphs, tables of steps and the other tools.** Only boxes that take one typed answer.
- **Three draws of each generated question,** so a rare version could behave differently.
- **Which questions count as money or percent** was sorted by the words in the label and the question, then checked by sample.
- **Six questions' own keys** go wrong when typed as stored, apart from row 4. Four are stored as LaTeX, which nobody types. In the other two, the box groups brackets and fractions differently from the text: in `70/(v-5)+70/(v+5)=3` the second fraction lands in the first one's denominator. The student can see it happen.
- **The checker-findings lane's 25 rows are not repeated.** None of its ten patches touches the files named above.

## Run it again

In a clean checkout of main, `<C>`, with this folder as `<F>`:

1. Copy `scripts/lib/answerCheckerSurvey/*.mjs` from this branch, then `inventory.mjs`, `boxOf.mjs`, `forms.mjs` and `mark.mjs` from here, into `<C>/scripts/lib/answerCheckerSurvey/`. Copy the two `.html` and two `.jsx` files into `<C>/tests/browser/`.
2. `node <C>/scripts/lib/answerCheckerSurvey/inventory.mjs <out>`
3. Start the shared rig with `RIG_TREE=<C> DRIVERS=1`, then `bash in.sh node <F>/type.mjs <out>`. It took about 55 minutes and goes on where it stopped.
4. `node <C>/scripts/lib/answerCheckerSurvey/mark.mjs <out>`
