# A box's own options change places: the boxes of PATH-BOX-OPTIONS-SHUFFLED

## What was wrong

A question can give each of its boxes its own options. The server shuffled a question's shared options but never these. In all 984 such boxes in the My Math Path banks and the secure tests, the right option was in the same place on every issue. A student who met the question again found it in the same spot.

## What changes, and its box

| File | Change | Box |
| --- | --- | --- |
| `functions/shared/boxOptionOrder.mjs` (new) | Which boxes keep their order, and the order drawn for the others | **(d)**, a fix |
| `functions/lib/mathPath.js` | An issued item is given the order; the copy sent to the browser is put in it | **(d)**, a fix |

Only the order shown changes. The option ids and the private grading are what they were. An item already issued has no order stored, so it is shown as before. A Live Challenge round open during the deploy is graded right.

## Which boxes keep their order

The rule is `FIXED_ORDERS` in `boxOptionOrder.mjs`. These are all the lists it holds back today: 708 of the 984 boxes.

| Rule | Lists | Boxes |
| --- | --- | --- |
| Yes or no | Yes / No; No / Yes | 250 |
| A name and its opposite | Function / Not a function; FUNCTION / NOT A FUNCTION | 197 |
| Relation symbols | < / ≤ / > / ≥ | 128 |
| Letters in order | x / y | 128 |
| A count | 0 / 1 / 2 (3 boxes); No / Exactly one / Exactly two real ordered-pair solutions (1) | 4 |
| A closing option | Candidate A only / Candidate B only / Both candidates | 1 |
| How often | none today: Never / Sometimes / Always is held for later content | 0 |

The other 276 shuffle, all in the Path banks. One of them is in a question drawn as a tool, so it is never shown.

All 672 boxes of the secure tests keep their order. In District DOL 2 the answer itself is the same in all 64 versions, which no shuffle could change.

Three lists that look ordered do shuffle:
- **1 / 2 / 0** is not in counting order: the right answer was written first.
- **Increasing / Decreasing / Constant**: the bank writes Increasing / Decreasing both ways round, so it relies on no order.
- **"All real x" last**: it is one of three answers and does not refer to the others.

## How versions are counted

Every version of every question in the seed files: 7,314. One of them belongs to a question that is not active, so a count of active questions gives 7,313. It has no box with its own options, so the box counts are the same either way.

## Two counts of "first", and why they differ

This lane counts 551; the answer-checker lane counts 577. Both are right.
- **551** is what the server's grader accepts.
- **577** also counts 25 Honors unit test boxes keyed by the label "Yes", which the grader refuses, and one box in a question drawn as a tool. 551 + 25 + 1 = 577.

## Not changed

- **Assignments.** The browser draws them itself, on every open. An order there would move an assignment already begun.
- **The teacher's simulated Path** (`src/platform/simulation/teacherPathRuntime.js`). It has its own copy of the public payload, so a teacher there still sees the author's order.
