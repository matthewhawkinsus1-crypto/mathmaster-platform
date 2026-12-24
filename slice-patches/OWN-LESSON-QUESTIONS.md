# OWN-LESSON-QUESTIONS

Two Algebra II Honors lesson files, Operations on Polynomials and Dividing Polynomials, are replaced with our own
test questions. No student or teacher screen changes. **Its merge needs the owner's own yes.**

| | |
| --- | --- |
| Base | main `df50a21a8c9c`, tree `1219022437d2` |
| Tree after it | `4db7302ec45f0e335c86a42454956ad2ebfc948c` |
| sha256 | `da32f97e0e21eb39abab637bbcefa8076e243d25adecdb3b2311728f56cfe2f4` |
| Files | 84 in the patch, and two deleted by command |
| Switch ledger | 7 hunks, all box (c), wording only (`notes/own-lesson-questions.md`) |

**To apply it**, both steps in one commit; the tree above is after both:

```
git apply --index slice-patches/OWN-LESSON-QUESTIONS.patch
git rm teacher-import-jsons/algebra2-honors-module2/L1_Operations_on_Polynomials.json teacher-import-jsons/algebra2-honors-module2/L2_Dividing_Polynomials.json
```

It also applies on main `8397800f1` (tree `c6d1206d1f27` after it) and at the end of the landing order (tree `c8c7f3daa0b0`,
`c169c798bb48` after it). No test was run on those two trees.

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

The two files are replaced with our own. A separate writer wrote the questions from A2.7B and A2.7C.

## Checks

Audit six read the cut before this one and asked for one test: each of the 18 cards in the lesson's two sorts is held
to its own group. It is in this cut (`algebra2OperationsOnPolynomialsLesson.test.mjs`) and goes red when one card moves.
Nothing else changed, so the runs below, from that cut, were not repeated.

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
