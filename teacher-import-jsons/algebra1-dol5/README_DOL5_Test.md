# Algebra I and Algebra I Honors — District DOL #5 Test (STAAR mode)

Two Assignment V5 teacher imports for DOL #5 itself, shown on MathMaster's STAAR test screen. They follow the same blueprint as the DOL #5 Review (`README.md` in this folder): 13 questions, in the district's order.

| File | For | Questions | Suggested time |
|---|---|---|---|
| `Algebra1_DOL5_Test.json` | Algebra I classes | 13 | about 60 minutes |
| `Algebra1_DOL5_Test_Honors.json` | Algebra I Honors classes | 13, every one a harder version | about 70 minutes |

Both files are written by `scripts/content/build-algebra1-dol5-test.mjs`. Do not edit the JSON by hand: edit a question in the builder, then run:

```bash
node scripts/content/build-algebra1-dol5-test.mjs
```

## How it runs

- **STAAR mode.** The file says `"presentation": "staar"`, so students see the STAAR test screen: one question per page, Back and Next, Mark for Review, the "you have not answered" warning, the end-of-test review page, the STAAR toolbar (notepad, line reader, zoom, color schemes) and the Algebra I reference materials.
- **It is a test.** STAAR mode only changes the screen. The section is a DOL, and its own rules make it a test:
  - one try on each question;
  - no hints, no "Let's back up" step, no examples;
  - right/wrong and the worked solutions appear only after the student submits the test.
- **Students press Submit on each question.** An answer that is typed but never submitted is a draft. Submit Test lists any drafts, with a **Check it** button for each, before the student finishes.
- **No multiple choice.** Every answer is typed or built on a graph, like the review.
- **Every student gets their own numbers.** Each question has at least 32 versions, so a class of 32 can all have different numbers.
- **Calculator:** the platform's DOL default. The file does not turn on the graphing calculator. On a DOL the graphing calculator never names the number of solutions or where two lines meet, even if a teacher turns it on.

## Teacher setup

1. Import `Algebra1_DOL5_Test.json` for Algebra I classes and `Algebra1_DOL5_Test_Honors.json` for Algebra I Honors classes. Pre-Flight shows each one valid, with no errors and no warnings.
2. For an Honors class, Pre-Flight keeps all 13 questions. The Honors file meets the Honors depth rule on its own (4 of 4 areas: DOK 3, find the error, modeling, several representations). A DOL needs no CCMR items.
   - Do not assign the regular file to an Honors class: it does not meet the Honors depth rule, so Review would block it.
3. Give the test after the DOL #5 Review (and the STAAR Format Practice, if you use it).
4. **The STAAR screen must be in the live build.** It is on `main` (`src/components/staar/`), and so are the drawings for question 7 (a rectangle, or a triangle in Honors). Check what is live with `node scripts/release-firebase.mjs --whats-live` before students start.

## What is in it

Test question N assesses what review question N practised: the same TEKS, the same angle and the same kind of answer, with a new situation and new numbers. No prompt is copied from the review.

| # | TEKS | Like review # | What the student does | Answer type |
|---|---|---|---|---|
| 1 | A.2A | 1 | Writes the domain and range of a raffle-ticket table as sets | Two sets |
| 2 | A.2C | 2 | Writes g(x) = mx + b from four rows whose x-values skip | Equation |
| 3 | A.2I | 3 | Writes the equations of Line 1 (no x = 0 row) and Line 2 from their tables | Two equations |
| 4 | A.2I | 4 | Writes the system for two families' popcorn-and-drinks purchases | Two equations |
| 5 | A.3C | 5 | Graphs y = (p/q)x + b, a positive fraction slope | Graph a line |
| 6 | A.3C | 6 | Reads the x-intercept and the y-intercept of a graphed line | Two numbers |
| 7 | A.5A | 7 | Solves a rectangle's perimeter equation (the rectangle is drawn), then finds its length and width | Two numbers |
| 8 | A.5A | 8 | Solves a(n − b) = c(n + d) | Number |
| 9 | A.5C | 9 | Finds the number of deluxe car washes from a count and a total | Number |
| 10 | A.5C | 10 | Finds x in px − qy = 0, y = x + k | Fraction |
| 11 | A.3A | 11 | Finds the slope of Ax − By = C (a positive fraction) | Fraction |
| 12 | A.3F | 12 | Graphs a system (one line rises, one falls) and gives the solution | Graph a system |
| 13 | A.3G | 13 | Estimates where two gyms' total costs are equal | Two numbers, ±½ month and ±$10 |

### The Honors file

The same 13 places and TEKS. Each place is a harder version of the same skill:

| # | TEKS | DOK | How it is harder | Answer type |
|---|---|---|---|---|
| 1 | A.2A | 2 | Domain and range of muffin boxes from words, with no table | Two sets |
| 2 | A.2C | 2 | y = mx + b from a graph with a fraction slope | Equation |
| 3 | A.2I | 2 | Neither table has an x = 0 row, and Line 2's x-values go up by 3 | Two equations |
| 4 | A.2I | 2 | One equation compares the prices: "costs $e more than r times…" | Two equations |
| 5 | A.3C | 2 | Graphs a line given in standard form | Graph a line |
| 6 | A.3C | 2 | The intercepts of a draining-tank graph, and what each one means | Two numbers |
| 7 | A.5A | 2 | A triangle whose three sides are all expressions: find x, then the longest side | Two numbers |
| 8 | A.5A | 3 | Finds the step with Ana's mistake in a worked solution, then the correct answer | Two numbers |
| 9 | A.5C | 2 | Ticket counts related by a difference ("k more than"), not a total | Number |
| 10 | A.5C | 2 | px + qy = r, y = x − k: both x and y are fractions | Two fractions |
| 11 | A.3A | 3 | Works backward: the k that gives kx + By = C a given slope | Number |
| 12 | A.3F | 2 | A system with one line in standard form | Graph a system |
| 13 | A.3G | 3 | From a taxi-cost graph, writes when Company A is cheaper | Inequality (x > __) |

Every question has a worked solution with steps and a "Watch out" line, shown after the test is submitted. All questions count the same.

## Verification

- `node scripts/check-teacher-import.mjs teacher-import-jsons/algebra1-dol5/Algebra1_DOL5_Test*.json`: both valid, 0 errors and 0 warnings. The Honors file is ready for an Honors class (depth 4 of 4).
- `tests/platform/algebra1Dol5Test.test.mjs`:
  - each committed file is exactly what the builder writes;
  - the blueprint place by place, on the review's TEKS, and no prompt copied from the review;
  - STAAR mode resolves to the STAAR screen for the section (by id and by role). The section has one try, no hints and feedback after submit. No question has hints, a back-up step or its own calculator;
  - no multiple choice; every question is a family with at least 32 versions;
  - **every key, for 24 versions of every question:** the answer is worked out in the test from what that version shows (the table, the graph, the equations, the story's numbers), never read from the key. The server's grader marks it right, and marks plausible wrong answers wrong (two or more per question);
  - no version reads "1y", "+ −", "+ 0", a negative denominator, a double space or a raw placeholder (up to 1,500 versions of each question).

## Not verified here

- How the test looks on the STAAR screen in a browser (the tables, the drawings, the two-line graphs, Ana's worked steps) was not checked on a real screen. Open one student preview of each file after import.
- Honors 8 asks for a step number. Its answer is always Step 3, though Ana's numbers change for each student.
