# Number boxes: the boxes of NUMBER-BOX-ACCEPTS-OWN-UNIT

The owner's answer Q154 (22 December 2026): **a number box accepts the number followed by that question's own unit, that unit only.** The rule changes in `functions/shared/fieldUnits.mjs` and the new `functions/shared/fieldUnitReading.mjs`, box **(a)**. Three files only load the new one. It is grading code; the integrator gave the go-ahead in writing.

## What people will see

"How much has Daniel earned after 90 minutes, in dollars?" now takes `10.5 dollars` as well as `10.5`. The number is marked exactly as before. Any other word after it is still wrong.

Measured in the real answer box, on screen and by the server, for the 125 lesson boxes whose label names a unit:

| | Main | With this patch |
| --- | --- | --- |
| Take their unit, typed in the editor | 38 | 125 |
| Take it only as plain text | 10 | 0 |
| Refuse it | 77 | 0 |

## What the rule now reads

- `($)`, "in dollars?" and "Total sales, in dollars, for that many boxes".
- The thing a label asks how many of: "How many boxes …?", "The least whole number of minutes …". **Only when the label shows no unit of its own.** So "the cost at that number of hours, in dollars" takes dollars and never hours.
- Two more units: units and joules.
- The unit words that the maths editor rewrites as they are typed: "seconds" arrives as `\sec onds`, "minutes" as `\operatorname{\mathrm{mi}}\nu tes`.

## The whole unit or nothing

The audit of 22 December found that "How many square feet of carpet are needed?" was read as feet: `40 feet` was right and `40 square feet` wrong. No label in the content has that form, but a teacher's own lesson can. Now the whole unit is read:

| The label asks for | Takes | Refuses |
| --- | --- | --- |
| square feet, sq ft, sq. ft., feet squared, feet² (and cubic, and the other lengths) | `40 square feet` | `40 feet` |
| thousand dollars, million people, dozen eggs | `5 thousand dollars` | `5 dollars` |
| light years, nautical miles, kilowatt hours, and a short list like them | `4 light years` | `4 years` |
| more, total, whole, different … boxes | `4 boxes` | |
| square tiles, student tickets, vigorous minutes | `4 tiles`, `4 tickets`, `4 minutes` | |
| miles per hour, miles an hour | `60 miles per hour` | `60 miles` |
| gallons per minute, pounds per square inch, hours and minutes: not read for sure | the number alone | any unit |

## Every kind of label that is read differently from main

**Takes more than today:**

| Label | Main takes | Now also takes |
| --- | --- | --- |
| "Second trip: money ($)" | nothing | `375 dollars` |
| "How much has he earned, in dollars?" | nothing | `10 dollars` |
| "Total sales, in dollars, for that many boxes" | nothing | `1101 dollars` |
| "JK (units)", "k ≈ (joules)" | nothing | `11 units`, `84 joules` |
| "How many boxes …?", "The least whole number of minutes …" | nothing | `180 boxes`, `116 minutes` |
| "How many square feet …?", "How many thousand dollars …?" | nothing | `40 square feet`, `5 thousand dollars` |
| "Number of student tickets" | `30 students` | `30 tickets` |
| "Number of square tiles" | `30 squares` | `30 tiles` |
| "Number of tickets ($)" | `30 tickets` | `30 dollars` |

**Takes less than today.** In each, main took part of the unit for the whole of it. No label in the content is one of these.

| Label | Main takes, and now does not | Now takes |
| --- | --- | --- |
| "Number of miles per hour", "Number of miles an hour", "Number of meters per second" | `60 miles`, `9 meters` | `60 miles per hour`, `9 meters per second` |
| A length squared or cubed, as ² or in words: "Number of units²", "Number of inches squared", "Number of meters cubed" | `4 units`, `4 inches`, `4 meters` | `4 square units`, `4 square inches`, `4 cubic meters` |
| "Number of square feet", "Number of square units" and the other square lengths | `4 squares` | `4 square feet`, `4 square units` |
| "Number of person hours" | `4 people` | `4 person hours` |

I found these by reading 6,930 made-up labels both ways: 55 things to count, 6 beginnings, 21 endings. **Nothing else I tried takes less.** "Number of students per bus" still takes `30 students`, as do tickets per hour, pages per day, books per shelf, cookies per batch, points per game, seats per row and miles per gallon.

## Limits

- When the label also shows the unit in brackets, main's reading stays beside it: "Number of miles per hour (mph)" still takes `60 miles`.
- "square yards" and the others not in the table of units take the full words only, not "sq yd".
- A describing word before a unit is passed over: "How many metric tons?" takes `4 tons`, "school days" takes `4 days`, "leap years" takes `4 years`.
- "How many mg?", "How many miles per gallon?" and "How many students per bus?" take the number alone, as on main.

## Words the answer box rewrites in the middle

Typing the new units into the real answer box showed one more gap. The box turns "or", "and", "int", "log" and others into symbols inside a word too: "visitors" is sent as `visit\lor s`, "candles" as `c\land les`, "points" as `po\int_{…}^{s}`. The first cuts did not read those back. I typed 217 unit words and common nouns, and 11 more after: 98 are rewritten and all 228 are read back. The word must still be exactly the box's own unit.

## The sweep

Every labelled answer box in the lessons, the banks and their drafts: 35,028 boxes, 2,970 different labels.

- **59 labels gain a unit,** each from none to one. **None loses one.** The same 59 as in the cut before.
- **249,480 answers** (each label with 2 keys, and 42 endings): 100 become right, **none that was right becomes wrong**, and the browser and the server agree wherever both were asked.

## The first load gets smaller

The first cut of this patch added 491 bytes to the student's and the teacher's first load. The owner's rule is that nothing is added, so it was cut again. Measured on two builds with file names, commit and build time held still, against main `53cb8403c`:

| First load | Main | This patch | Difference |
| --- | --- | --- | --- |
| Sign-in | 135,255 | 135,255 | 0 |
| Student home | 697,259 | 697,227 | 32 fewer |
| Teacher home | 807,413 | 807,381 | 32 fewer |

- **Moved:** two readings are needed only when an answer is marked: what a label asks how many of, and the editor's spellings. They live in `fieldUnitReading.mjs`, which loads with the form comparators (`formSpecificFieldGrading.mjs`): the question screen, the server's marking and the editor's check. My Math Path and the teacher's simulation load it themselves.
- **Shortened:** the table of units is written one line a unit, without the regular singulars. It reads the same spellings as before, and one more: "cubic centimeter".
- **If a screen ever forgets to load it,** a box takes the units it took before, never more. A test starts each marking surface alone and fails if one does.

## Still wrong, and pinned

Another unit; a unit with no number; two units; the unit written twice; a wrong number with the right unit; a unit in a box whose label asks for none ("How many solutions …?").

## How this meets the new-courses lane's two grader patches

Read in full, code and notes, at the tip `4d3032c90` of `claude/lane-new-courses-geometry-precalc-calculus`. All three come from one habit of the answer box: it writes a maths name as a command, `\sin`, `\ln`, `\sec`.

| Patch | What it covers | Where |
| --- | --- | --- |
| GRADER-FUNCTION-NAME-FORMS (sha256 `42347b47…`) | A function name written another way: `\sin x` for `sin(x)`. Read only when the key and the answer both hold a function with its argument | `functionNameForms.mjs` (new), `answerEquivalence.mjs` |
| GRADER-READER-KNOWS-FUNCTIONS (sha256 `6fa10146…`), on top of it | `2sin(x)` is not `sin(2x)`: the polynomial reader takes a function and its argument as one thing | `algebraicForm.mjs`, `factoredPolynomialExpressionEquivalence.mjs` |
| This one | A unit word after a number: `1.57\sec onds` is 1.57 seconds. Read only when the key is a plain number and the box shows that unit | `fieldUnits.mjs`, `fieldUnitReading.mjs` |

**The rewriting is not repaired twice.** A key is either a plain number or holds a function, never both, so no answer reaches both repairs. No file is changed by two of them.

**Checked together.** All three apply with no conflict on main `53cb8403c`, and their tests pass together. I marked 2,592 answers typed in number boxes (right units, wrong units, `\sec x`, `\log s`, `cost`): the two function patches change none. I marked 20 answers to function keys, in boxes with and without a unit: this patch changes none.

## Release

- Deploy the functions and the site together: the same file marks lessons in the browser and answers on the server.
- Lessons use the new rule at once. My Math Path, secure tests and Live Challenge store or draw the unit with the question: an item already issued in My Math Path or a test keeps its old marking.
