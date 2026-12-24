# OWN-LESSON-QUESTIONS

Two Algebra II Honors lesson files, Operations on Polynomials and Dividing Polynomials, are replaced with our own
test questions. No student or teacher screen changes. **Its merge needs the owner's own yes.**

| | |
| --- | --- |
| Base | main `df50a21a8c9c`, tree `1219022437d2` |
| Tree after it | `c09c24314c967ec4ac18ed65a6847975073bf306` |
| sha256 | `5989db774cd6200b771186ffbfb985fdc04858254f9de6ecaa7cb370637cf656` |
| Files | 84 in the patch, and two deleted by command |
| Switch ledger | 7 hunks, all box (c), wording only (`notes/own-lesson-questions.md`) |

**To apply it**, both steps in one commit; the tree above is after both:

```
git apply --index slice-patches/OWN-LESSON-QUESTIONS.patch
git rm teacher-import-jsons/algebra2-honors-module2/L1_Operations_on_Polynomials.json teacher-import-jsons/algebra2-honors-module2/L2_Dividing_Polynomials.json
```

It applies unchanged at the end of the landing order too (#954, #988, #990, LATE-ANSWER-MOVES, HOME-SAYS-LATE-ANSWERS-WAIT,
#955, #960, #962, polish set A; tree `c8c7f3daa0b0`) and gives `27d85d3801de40c369654cd5d449cdf031dfff3c`. No test was
run on that tree.

## What it does

- **Out:** the two files in `teacher-import-jsons/algebra2-honors-module2/`.
- **In:** `tests/fixtures/lessons/Polynomial_Operations.json` (32 questions, A2.7B) and `Polynomial_Division.json`
  (33 questions, A2.7C). They are for tests and are not in the lessons a teacher imports.
- **Every test, browser file, script and list** that read the old files reads the new ones. Sweeps over the
  lesson files read the new folder as well, so no counted minimum went down.
- Recovery Practice's question families are unchanged. No line of app or server behaviour changed: `src/` has one
  comment and six maintainer's notes reworded.
- `ciAreas.mjs`: a change in the new folder runs the student and teacher journeys, the answer audit and the
  every-question render.
- Old records are shortened, each with a note at its top that says so. None is deleted.

## How the questions were written

Written for MathMaster from A2.7B and A2.7C. No outside lesson was used.

- The writer had not seen the lessons they replace. The brief gave the standards, the question kinds the tests
  need, the counts and the file format.
- I had read the old lessons, so I wrote no question. I wired the tests, worked each key out by hand, and compared
  old and new by machine and by eye.
- Items that came out too close were sent back with no word of what they resembled. The writer changed three
  questions and, in a sort, two statements.
- One line is mine: in Practice 9 of Polynomial Division I swapped the writer's divisor and quotient, so the work
  fits a 344px screen.
- What the brief fixed, and so is alike by design: the kinds of question, the tools, the number in each section, and
  the categories of the two sorts, which are the ones the app has a back-up step for.

## Checks

On this tree, unless a line says otherwise:

- Full platform suite: 22,897 tests, 22,895 pass, 2 skipped, 0 failed. `tests/tools`: 2,035 of 2,035.
- Lint 0. The switch ledger is clean.
- Emulator: the lesson import, 6 of 6; the demo school's people and work, 21 of 21.
- Browser, 12 files, all pass: the two lessons' own drivers, `afterLastMiss`, `feedbackTeaches`, `divisionReplay`,
  `everyQuestionRenders` as CI runs it, and six journeys on the teacher and student harness (dividing polynomials on a
  phone, a colleague's class, the section door, the setup guard, submit and finish, and the main walk).
- On main `60a4f37aa616`, before the join: 58 journey files on the teacher and student harness, all pass. Two of them
  failed while the machine was short of memory and pass when run again.

## Found on the way, not changed

- **Long division on a narrow phone.** With a two-digit term such as `+13y` under a three-term divisor, the math is
  3px wider than its cell at 344px and 320px, and the bracket is 9px wider than its box at 344px. It is the same on
  main; the old question had one-digit terms. The new question has one-digit terms too, so the check still holds
  what it held.
- `docs/platform/writing-standard/first-list.txt` still names the old files. It is pinned and left as it is.
