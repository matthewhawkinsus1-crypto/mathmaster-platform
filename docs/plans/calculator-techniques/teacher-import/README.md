# Calculator technique items: the G1 teacher-import set

`G1_Solve_by_Graphing_Each_Side.json` is an Algebra I lesson file with ten "solve by graphing each side" items:

- Classwork: four items in Learn mode. The routine ticks as the student does it, and a coach line names the next step.
- Practice: three items in Learn mode and three in Show mode. Show mode lists the routine and ticks nothing.

Each item is graded in five equal stages: left side graphed, right side graphed, the window shows the crossing, the crossing read, and the answer from the point. TEKS A.5A is named from memory and is **to be checked against TEA's text**.

## Why it is here and not in `teacher-import-jsons/`

The calculator technique switch (`CALCULATOR_TECHNIQUES` in `functions/shared/learningDesignSwitches.mjs`) is **off as shipped**. While it is off, this file cannot be imported: the compiler has no tool for its items. The content gates run Pre-Flight over every file in `teacher-import-jsons/` and `docs/assignments/`, so the set is kept out of both. It changes no existing test. `tests/platform/calculatorTechniqueImportSet.test.mjs` checks it with the switch on: it compiles, passes Pre-Flight with no error and no warning, and every item is graded by the server.

The items are ten separately written items, not a generated Question Family. The server does not grade a family template, and Recovery deals only family versions, so Recovery never deals a technique item.

## How a teacher imports it, once the owner turns the switch on

1. The switch is turned on (one line in `functions/shared/learningDesignSwitches.mjs`), and the site is built and deployed from that commit. That is the owner's decision; this lane does not do it.
2. Optionally, the file moves into `teacher-import-jsons/` (for example `teacher-import-jsons/algebra1-calculator-techniques/`), so the content gates check it with every other lesson from then on.
3. On the Assignments tab, the teacher opens **Create and Assign** ("paste/upload one"), drags the .json file in (or pastes it), and reviews it in Pre-Flight like any other lesson file. Pre-Flight blocks a technique item outside Algebra I, a Learn item outside Warm-Up, Classwork or Practice, a Show item outside Practice, anything on a Test Cycle or with an assessment context, and any item where students would not get the graphing calculator.
4. Students use the question's own graphing calculator. The calculator rule still decides whether there is one: a grade 6 or 7 class gets none unless a student has a calculator accommodation.

A technique item is **not recovered from a draft**: if a student leaves partway, the routine is not restored when they come back (slice 2 of the design, not built yet).
