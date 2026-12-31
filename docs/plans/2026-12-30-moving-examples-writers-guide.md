# Moving examples: the writer's guide

**Date:** 30 December 2026. **For:** the lanes that write moving examples, and their auditors. **Base:** `225bf1b91d` (the launch line's tip) with its trial, 02 to 60.
**Status:** the form and its checker are built, with a first two plans: `slice-patches/moving-examples/01-PLAN-FORM-AND-CHECKER.patch` on `claude/lane-polish-fixes-question-screen`. **Start from that patch.** Its audit's changes are in it; it is not on any line yet. The switch, `MOVING_EXPLANATIONS`, is off.

A **plan** is plain data: one problem like the student's, with other numbers, and the steps that solve it. You write no drawing code. The program builds the picture from the plan, and refuses a plan it cannot build.

## 1. Where a plan goes

- **One file for each lesson,** with its Honors copy in the same file: `src/platform/supports/workedExample/movingExamples/<course>/<unit>.js`. The names are fixed in `scripts/lib/movingExampleUnits.mjs`: a file with another name is refused. The split in section 7 says who writes which. No two lanes write one file.
- **Touch nothing else.** Not `movingPlan.js`, `movingStage.js`, `MovingBoard.jsx`, the form (`planForm.js`), or the checker. If the form cannot say what you need, tell track 13's first lane.
- **One plan may cover many questions, and a question may have more than one plan** (section 5). A plan covers many questions when the same steps answer them. Do not stretch it: a student must see their own kind of problem.

## 2. A plan, whole

```js
export default {
  lessons: { a: 'algebra1-module3/T1_L1_….json', h: 'algebra1-module3/T1_L1_…_Honors.json' },
  plans: [{
    id: 'parentheses-one-side',
    covers: ['a:m3l1-wu-2'],                      // lesson, then questionId
    problem: 'Solve $4(x - 9) = -12$ for $x$.',
    es: { problem: 'Resuelve $4(x - 9) = -12$ para $x$.' },
    start: '4(x - 9) = -12',                      // the problem's mathematics. Several lines: an array
    steps: [
      { line: { doing: '4 \\cdot x - 4 \\cdot 9 = -12', gives: '4x - 36 = -12' }, keeps: 'solutions',
        say: 'Multiply each term inside by 4.', why: 'The 4 multiplies the whole group.', es: { say: '…', why: '…' } },
      { move: { do: 'add', by: '36' }, say: 'Add 36 to both sides.', why: '…', es: { … } },
      { move: { do: 'divide', by: '4' }, say: 'Divide both sides by 4.', why: '…', es: { … } },
      { check: { put: { x: '6' } }, say: 'Check. Put 6 in for x.', why: '…', es: { … } },
    ],
    answer: 'x = 6',
  }],
};
```

**How a question is named:** its lesson file and its `questionId`. The same `questionId` is used in different lessons for different questions (55 of them), so never the id alone.

## 3. The four kinds of step

| Kind | What the student sees | What you write | What the program works out |
| --- | --- | --- | --- |
| `move` | A tile lands on both sides. What cancels is struck out. The new line arrives. | `do` (add, subtract, multiply, divide) and `by` | The new line, by Step Algebra's own engine. The moves must be together and end at the solved line. One letter only. |
| `line` | A line, what is being done to it, the new line | `doing`, `gives`, `keeps`; and `from` when it does not start on the line before | Whether each line is true (below) |
| `check` | The values drop into the first problem | `put`, the values | Both sides |
| `plane` | Points, lines, a rise and run, shading, one part at a time | `points: [[x, y]]` with `on` (the equation each is on), `lines: ['y = 2x + 1']` or `{ is, dashed: true }`, `shade: ['y > 2x + 1']`, `arrows: [[[0, 1], [1, 3]]]` | Where each line and the shading go |

**`keeps` says why a `line` is true:**

- `'solutions'`: the lines before and after have the same solutions (equations, inequalities).
- `'value'`: the same value (expressions). With `with: { x: 4 }`, the same value at those numbers, for putting a number in.
- `'true'`: each line is a true statement at `with`.
- `'words'`: no program can check it. Then `because` must say why it is true, for the auditor. Use it last.

Under `\overset{?}{=}` a line asks and does not claim. A function is `functions: { f: '2x + 1' }`. If the answer is in words, write `proof: 'words'`, `because`, and `answerSays`.

**The parts must agree.** The problem, the working and `answerSays` are typed apart, so the program holds each to the others, in both languages.

- Every number of the problem is somewhere in the working. If one is only said, name it: `notUsed: ['2026']`. Your auditor is shown it.
- The working starts on the problem's own equation, with the same numbers.
- `answerSays` has a number of the answer, and none that is in no line.

**How to write a line so that it is read and drawn right:**

- The problem and the answer are drawn larger than the steps. A formula there wider than a phone is broken after its sign by itself. A side that is still too wide is refused: use shorter numbers.
- `4x(x - 1)` multiplies. `f`, `g` or `h` right before a bracket is a function: give its rule in `functions`, or the program refuses the line. For a length `h`, write `h \cdot (3 + h)`.
- An interval open at one end needs `\left(-2, 4\right]`. Written `(-2, 4]` it is drawn wrong, and the program refuses it.
- A bar needs `\left|x + 2\right|`; the cube root of a negative is `\sqrt[3]{-8}`.

**What a plane shows is held to its words.** The checker refuses:

- an arrow that ends outside the plane, or where nothing is drawn. End it on a point, a line, an axis or another arrow, or say why (`because`);
- shading that leaves nothing of the plane;
- two labels that cover each other, a dot on a label, or a label that does not fit. A label stands to the right of its point and a little above;
- a plane of more than 40 squares. Use smaller numbers: 36 points, not 240;
- a step that says plot, draw, graph or shade and draws nothing new. A `line` step draws nothing;
- a `line` step that speaks of "the shaded part" or "the dashed line". The plane is on screen only in a `plane` step.

An arrow is gone in the next step. Repeat it where the student must still read it. Points, lines and shading stay.

**Not possible yet** (section 9): a curve, a number line, planes in space, cards that slide, `\hline` in a table. Show such a question with `line` and `plane` steps where they teach it well. Where they do not, leave it out and list it in your status file with the picture it needs. **A poor example is worse than none.**

## 4. The words

- Say one action in a step. Give its reason in `why`.
- `say` is at most 90 letters, `why` at most 110, and a plan has 2 to 8 steps. A step moves for four seconds at most.
- Short, plain words, as a teacher says them at the board. Never "simply", "just" or "easy".
- Every sentence has its Spanish beside it, in `es`; words in `answerSays` have theirs in `es.answer`. The student sees the Spanish only if every number and formula in it is the English's, in the same order, so the program refuses it otherwise. Write "the `$x$`-term", never "x-term", and put a group in dollar signs: `$(x - 2)$`.
- Never say "your problem is…". You do not know it.
- The app has a box of its own under the answer page, about the student's question. After a written example it is there only where today's app has an example too. You write nothing for it.

## 5. Numbers, and keeping the answer safe

1. **The numbers are always different from the student's,** and the answer is different too. The program tries this on the question itself.
   - **Where each student has their own numbers, write two or three plans that cover the same question,** with numbers far apart. No one example is safe for every student. The player shows the first one that is safe for that student, and none if there is none. The program tries 30 made-up students and says how many have no safe example. Small answers clash most: an answer of 2 is "shown" by any 2 in a step, and by `x = 20`, which begins with it. So make the second plan's numbers and its answer begin with other digits. Whether numbers vary is the platform's own answer (`canGenerateDistinctVariants`), the one track 14 reads.
   - **A number is an answer only where it is a number.** The 2 in `x^{2}` is not the answer 2, unless the question asks about powers. The 1 in `\frac{1}{100}` is not the answer 1, the 3 in `\sqrt[3]{x}` is not the answer 3, and the 0 in `0 = x^{2} - 9` is not the answer 0. **In words it is one:** say "the first two equations", not "equations 1 and 2".
   - **A Warm-Up needs two.** A whole class has the same numbers in it, and each assignment its own, so the program tries 60 assignments.
   - **An answer counts however it is written.** A root, a built fraction, a decimal or a product that comes to the student's answer is that answer. Every line counts: `from`, `doing`, `gives`, and what a plane shows.
   - **A line of the plane is the same line times a number:** `50x + 25y = 200` is `200x + 100y = 800`. Divide yours out and look at the student's.
   - **Where a question asks for a unit, use another unit. Where it asks for the role of one part, ask about another part.** The program does not see these.
   - **Keep away from the lesson's own lines.** Beside its question, an example must not show one of the student's sides worked out. It must not share a side and an answer with any question of the lesson.
2. **No example is a question of any lesson,** exit tickets and tests included. The program looks through all 1,664.
3. **Never show which case the question is.** If it asks how many solutions there are, or whether something works, use an example that does not name the student's case. The program sees some of this; you and your auditor must see the rest.
   - **For a yes or no, or an either-or question, mix the cases.** If every example shows the other case, a student learns that the answer is the example's opposite.
   - **Some answers nothing can tell** (some matrix answers, a transformation to build). The player shows no written example there, and the program names the questions: `NEVER SHOWN`. Leave them out.
4. **A lesson's own written example stays.** If the question already shows one (265 do), write the same problem in your plan and add `card: '<its id>'`. The plan then only makes it move. Its steps are your words, so they must say no answer that the card in words does not. A Classwork question that names no card can borrow one from an earlier question on its skill: the program says which. Add that question to the `covers` of the card's plan: nothing moves there by itself. It is asked what the card in words is asked, and no more. A student whose own numbers keep the card from them sees today's example. **A card can also be withheld** because it is one of the student's own questions. To give them an example then, write another problem and add `standIn: true`: it is shown only where the card is not. Its numbers stay outside every range the lesson deals, or it is withheld too.
5. **Exit tickets and tests show no example,** so nothing is written for them.

Track 14 keeps every `questionId` and changes no question's numbers (its answer, 30 December, 16:00 UTC), so a plan still fits after its work.

## 6. Check it, then hand it over

- `node scripts/check-moving-examples.mjs algebra1/module3-t1-l1` lists every fault, and what is not covered yet. It writes nothing.
- **Once, before a lesson is called ready:** `node scripts/check-moving-examples.mjs algebra1/module3-t1-l1 --times=400`. It asks the player 400 times, each time as another student of another assignment, and prints for each question how often no example was safe. More than 1 in 100 is a fault: write one more example with other numbers. About a minute a lesson. **Name every question that is above 0, with its count, in your lesson's README,** so that the next writer sees it. At 1 in 100 or fewer it may stay so: that student sees today's example.
- `node scripts/check-moving-examples.mjs algebra1/module3-t1-l1 --problems` prints **only the problems** and the questions each covers. **The auditor starts here, and solves each by hand.**
- `… --working` then prints each step, and marks every line that only a person can check. The auditor compares.
- **See it on a screen,** on the sealed rig: `tests/browser/movingExamplesWritten.mjs --lessons=<folder> --unit=<unit> --shots`, with the switch on in its own server. It plays every step of every plan on a laptop and a phone.
- `tests/platform/movingExamplesPlans.test.mjs` runs the same checks on every plan file it finds. You add no test. It is proved to fail on a false step, a wrong answer, and a student's answer shown.
- **The switch ledger:** `node scripts/switch-ledger.mjs --base <your base> --write-pending` makes one record for each new plan file. Its box is `b`, and its note is `notes/moving-examples-plans.md`.
- **Send one lesson at a time:** one patch, cut as one plain change (one commit, its ledger record in it), its sha256, its tree, how many questions it covers, and which it leaves out and why.

## 7. The split

Counted on this base, for one made-up student. **1,664 questions:** 149 are exit tickets or the unit test and never show an example. Of the other 1,515, 84 move today. **1,431 need one.** 779 of them have an example in words; 652 have nothing.

| Lane | Course and files (`teacher-import-jsons/…`) | Its folder | Questions |
| --- | --- | --- | --- |
| **13a** (first lane) | Algebra 1, Module 3: equations, inequalities, systems. `algebra1-module3` | `algebra1/module3-*` | 359 |
| **13b** | Algebra 1, the rest: `algebra1-dol1`, `-dol3`, `-dol5`, `-module2-topic2`, `-module4`, and the two Algebra 1 files of `thanksgiving-packet` | `algebra1/` all other names | 437 |
| **13c** | Algebra 2, polynomials and radicals, both levels: `algebra2-polynomials-radicals`, `…-honors`, `algebra2-honors-radicals` | `algebra2/` | 386 |
| **13d** | Algebra 2 Honors, functions and systems: `algebra2-honors-module1`, `-dol2`, and the Algebra 2 file of `thanksgiving-packet` | `algebra2-honors/` | 249 |

Many are Honors copies or repeats, so there are fewer plans to write than questions: 1,200 different prompts, and one plan often covers several.

## 8. How a student gets to it

Behind a switch of its own, `WRITTEN_EXAMPLES` (`movingExamples/writtenSwitch.js`), off, and only where `MOVING_EXPLANATIONS` is on too. With that one on alone the app is what it is without these files. When a question that may show an example is met, the app loads the list of which lesson has which question (14 KB before compression), then that one lesson's file. Then:

- **It stands in for words, or for nothing.** An example that moves already stays, and so does one the lesson wrote, unless the plan is that very one (`card`).
- **It opens by itself only where today's example does.** Where today has none, it is for the asking. On the second Classwork question of a skill the app opens an example with its first steps only, if that example can hand over there. Many of today's cannot and stay closed. A written one always could, and since file 26 it stays closed there too. Without 26 it would open at 57 questions of all lanes where nothing opens today. One word turns that round: `OPENS_WHERE_TODAYS_STAYS_CLOSED` in `writtenExamples.js`.
- **A question whose words were changed gets none.** Its plan was checked for the words it was written for.
- **A file that comes late, or not at all,** leaves what the question shows today. Nothing changes while a student reads.

## 9. Pictures that are not here yet

| What | Where it would go | Needs `MovingBoard.jsx` |
| --- | --- | --- |
| a curve (V, parabola, root, exponential), a number line, a table filling in, an area model | the player's own figure, in `WorkedExamplePlayer.jsx` | no: it already hands a figure its parts by name |
| a graph that slides, planes that turn, cards that move to a group | `MovingBoard.jsx` | yes |

The first lane builds the first row next. Until then, leave such a question out and list it.
