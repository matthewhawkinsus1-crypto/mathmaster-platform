# Moving examples: the writer's guide

**Date:** 30 December 2026. **For:** the lanes that write moving examples, and their auditors. **Base:** `225bf1b91d` (the launch line's tip) with its trial, 02 to 60.
**Status:** the form and its checker are built, with a first two plans: `slice-patches/moving-examples/01-PLAN-FORM-AND-CHECKER.patch` on `claude/lane-polish-fixes-question-screen`. **Start from that patch.** It is not audited yet, and not on any line. The switch, `MOVING_EXPLANATIONS`, is off.

A **plan** is plain data: one problem like the student's, with other numbers, and the steps that solve it. You write no drawing code. The program builds the picture from the plan, and refuses a plan it cannot build.

## 1. Where a plan goes

- **One file for each lesson,** with its Honors copy in the same file: `src/platform/supports/workedExample/movingExamples/<course>/<unit>.js`. The split in section 7 says who writes which. No two lanes write one file.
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

**Not possible yet:** a curve, a number line, planes in space, cards that slide, `\hline` in a table. Show such a question with `line` and `plane` steps where they teach it well. Where they do not, leave it out and list it in your status file with the picture it needs. **A poor example is worse than none.**

## 4. The words

- Say one action in a step. Give its reason in `why`.
- `say` is at most 90 letters, `why` at most 110, and a plan has 2 to 8 steps. A step moves for four seconds at most.
- Short, plain words, as a teacher says them at the board. Never "simply", "just" or "easy".
- Every sentence has its Spanish beside it, in `es`.
- Never say "your problem is…". You do not know it.

## 5. Numbers, and keeping the answer safe

1. **The numbers are always different from the student's,** and the answer is different too. The program tries this on the question itself.
   - **Where each student has their own numbers, write two or three plans that cover the same question,** with numbers far apart. No one example is safe for every student. The player shows the first one that is safe for that student, and none if there is none. The program tries 30 made-up students and says how many have no safe example.
2. **No example is a question of any lesson,** exit tickets and tests included. The program looks through all 1,664.
3. **Never show which case the question is.** If it asks how many solutions there are, or whether something works, use an example that does not name the student's case. The program sees some of this; you and your auditor must see the rest.
4. **A lesson's own written example stays.** If the question already shows one (265 do), write the same problem in your plan and add `card: '<its id>'`. The plan then only makes it move.
5. **Exit tickets and tests show no example,** so nothing is written for them.

Track 14 is finding which questions have the same numbers for every student. We have asked it to keep each `questionId`, so a plan still fits when a question changes and its check runs again. **Its answer is not in yet.**

## 6. Check it, then hand it over

- `node scripts/check-moving-examples.mjs algebra1/module3-t1-l1` lists every fault, and what is not covered yet. It writes nothing.
- `node scripts/check-moving-examples.mjs algebra1/module3-t1-l1 --problems` prints **only the problems** and the questions each covers. **The auditor starts here, and solves each by hand.**
- `… --working` then prints each step, and marks every line that only a person can check. The auditor compares.
- `tests/platform/movingExamplesPlans.test.mjs` runs the same checks on every plan file it finds. You add no test. It is proved to fail on a false step, a wrong answer, and a student's answer shown.
- **The switch ledger:** `node scripts/switch-ledger.mjs --base <your base> --write-pending` makes one record for each new plan file. Its box is `b`, and its note is `notes/moving-examples-plans.md`.
- **Send one lesson at a time:** one patch, its sha256, its tree, how many questions it covers, and which it leaves out and why.

## 7. The split

Counted on this base, for one made-up student. **1,664 questions:** 149 are exit tickets or the unit test and never show an example. Of the other 1,515, 84 move today. **1,431 need one.** 779 of them have an example in words; 652 have nothing.

| Lane | Course and files (`teacher-import-jsons/…`) | Its folder | Questions |
| --- | --- | --- | --- |
| **13a** (first lane) | Algebra 1, Module 3: equations, inequalities, systems. `algebra1-module3` | `algebra1/module3-*` | 359 |
| **13b** | Algebra 1, the rest: `algebra1-dol1`, `-dol3`, `-dol5`, `-module2-topic2`, `-module4`, and the two Algebra 1 files of `thanksgiving-packet` | `algebra1/` all other names | 437 |
| **13c** | Algebra 2, polynomials and radicals, both levels: `algebra2-polynomials-radicals`, `…-honors`, `algebra2-honors-radicals` | `algebra2/` | 386 |
| **13d** | Algebra 2 Honors, functions and systems: `algebra2-honors-module1`, `-dol2`, and the Algebra 2 file of `thanksgiving-packet` | `algebra2-honors/` | 249 |

Many are Honors copies or repeats, so there are fewer plans to write than questions: 1,200 different prompts, and one plan often covers several.

## 8. What is not built yet

**A student cannot see a plan yet.** The player must be told to look for one, and to load only the lesson's own file when a question opens, so that nothing joins the first load. The first lane builds that as a separate patch, behind the same switch. How the pictures look on a Chromebook and a phone is checked then.
