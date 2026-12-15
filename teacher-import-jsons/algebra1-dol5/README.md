# Algebra I and Algebra I Honors — District DOL #5 Review

Two Assignment V5 teacher imports prepare students for DeSoto ISD's DOL #5 (week of Dec 7–11, 2026). Algebra I and Algebra I Honors share one blueprint of 13 items. Each review is one Practice section. The DOL itself is the DOL #5 Test in this folder: a platform Test with Corrections and a Retest make-up (`README_DOL5_Test.md`).

**The review is twice the size of the DOL**, so students are over-prepared rather than under-prepared. Questions 1–13 follow the blueprint once, in its order. Questions 14–26 follow it again, and **each one comes at its TEKS from a different angle** than the other questions on that TEKS: a different representation (a graph instead of a table), a different direction (working backward), a different situation, or a different kind of thinking (finding a mistake, saying what a number means).

The questions are written like the 2026 STAAR Algebra I released test: tables of values, graphs of real situations, word problems, "The table shows…" and "What is…". There is **no multiple choice**: the student types the answer or builds it on a graph.

| File | For | Questions | Suggested time |
|---|---|---|---|
| `Algebra1_DOL5_Review.json` | Algebra I classes | 26: the blueprint twice | about 150 minutes |
| `Algebra1_DOL5_Review_Honors.json` | Algebra I Honors classes | 33: the same 26 places (three harder), then seven Honors questions | about 195 minutes |

**Students can work it over several days.** It is one Practice section with no time limit. A natural split is questions 1–13 one day and 14–26 the next (27–33 on a third day for Honors).

Both files are written by `scripts/content/build-algebra1-dol5-review.mjs`. Edit a question there, then run:

```bash
node scripts/content/build-algebra1-dol5-review.mjs
```

## Teacher setup

1. Import `Algebra1_DOL5_Review.json` for Algebra I classes and `Algebra1_DOL5_Review_Honors.json` for Algebra I Honors classes. Pre-Flight shows each one valid, with no errors or warnings.
2. For an Honors class, Pre-Flight keeps every question. Five Honors questions (8, 22, 31, 32 and 33) are audited SAT items from MathMaster's CCMR bank, typed answers with no choices, so the file already meets the CCMR share (about 15% of 33 is 5).
   - Do not assign the regular file to an Honors class: Pre-Flight would replace its last questions with SAT items, which can be multiple choice.
3. Students get 3 tries on each question, with hints and immediate feedback. **Every question gives each student their own numbers.**

Every answer type here was already on `main` (typed numbers, fractions, equations, ordered pairs, sets, inequalities, graph a line, graph a system, the systems workspace). **One thing is new: question 7 draws triangle JKL** with the student's own side labels, using the question `figure` field from #710, which this review's PR includes. Until a build with that code is live, the import still works and question 7 shows its words only, with no drawing. Deploy the build before students start if you want the drawing. If you are unsure the live build has these, check with `node scripts/release-firebase.mjs --whats-live`. The files have no `presentation` field; STAAR mode is a separate piece of work.

## What is in it

"Item" is the 2026 STAAR released item a question mirrors, with new numbers and a new situation; "—" means it is written from the TEKS and the angle list.

| # | TEKS | Angle | Item | What the student does | Answer type |
|---|---|---|---|---|---|
| 1 | A.2A | Discrete domain, table | 23 | Writes the domain and range of a bike-payment table as sets | Two sets |
| 2 | A.2C | Table with skipping x-values | 29 | Writes f(x) = mx + b from four rows | Equation |
| 3 | A.2I | Two tables | 7 | Writes the equations of Line 1 and Line 2 from their rows | Two equations |
| 4 | A.2I | Words: two purchases | 50 | Writes the system for two school-store purchases | Two equations |
| 5 | A.3C | Graph y = mx + b, fraction slope | 9 | Graphs y = −(p/q)x + b by plotting two points | Graph a line |
| 6 | A.3C | Read the y-intercept from a graph | 49 | Reads the y-intercept and the zero of a graphed line | Two numbers |
| 7 | A.5A | Geometry: perimeter | 17 | Solves a triangle's perimeter equation (the triangle is drawn), then finds two sides | Two numbers |
| 8 | A.5A | Distributive, variables on both sides | 36 | Solves a(w + b) = c(w − d) | Number |
| 9 | A.5C | Count plus value | 3 | Finds the number of adult T-shirts | Number |
| 10 | A.5C | Substitution giving a fraction | 38 | Finds x in px + qy = 0, y = x − k | Fraction |
| 11 | A.3A | Slope from Ax + By = C | 24 | Finds the slope of a standard-form line | Fraction |
| 12 | A.3F | Graph two lines, one solution | — | Graphs a system and gives the crossing point | Graph a system |
| 13 | A.3G | Estimate where two pricing plans cost the same | — | Reads the crossing of two locker-rental plans | Two numbers, ±½ month and ±$5 |
| 14 | A.2A | Continuous range, graph of a situation | 44 | Writes the reasonable domain and range of a reading graph | Two inequalities |
| 15 | A.2C | Words: flat fee plus a rate | 40 | Writes y = mx + b for a scooter rental from two trips (decimal rate) | Equation |
| 16 | A.2I | Graph of two lines | — | Writes the equations of a rising and a falling line | Two equations |
| 17 | A.2I | Words: a count and a value | — | Writes the system for play tickets: how many, and how much money | Two equations |
| 18 | A.3C | Intercepts from standard form | — | Finds both intercepts of Ax + By = C | Two ordered pairs |
| 19 | A.3C | What the intercepts mean | — | Completes "the pool starts with __ gallons" and "is empty after __ minutes" | Two numbers |
| 20 | A.5A | Fraction coefficients | — | Solves (p/q)x + r = s − x | Fraction |
| 21 | A.5A | Find the error | — | Finds the mistake in Kai's worked solution and gives the correct answer | Number |
| 22 | A.5C | Elimination from standard form | — | Adds two equations whose y-terms cancel | Ordered pair |
| 23 | A.5C | Missing coefficient | — | Finds k so the system has a given solution | Number |
| 24 | A.3A | Slope from a table | — | Finds a fraction slope from four rows | Fraction |
| 25 | A.3F | Parallel lines: no solution | — | Graphs a system with one line in standard form; there is no solution | Graph a system |
| 26 | A.3G | Interpret the crossing | — | From a savings graph, writes when Jordan has saved more than Maria | Inequality (x > __) |

Every question has three hints, a "Let's back up" step, a worked solution with steps, and a "Watch out" line. All questions count the same.

### The Honors file

Places 1–26 are the regular file's, except three harder versions of the same angle. Then seven Honors questions:

| # | TEKS | Angle | Source | What the student does | Answer type |
|---|---|---|---|---|---|
| 8 | A.5A | Distributive, both sides (harder) | SAT `mm_sat_A_5A_challenge_1_nested_both_sides_v21` (item 36, harder) | Solves a(x + b) + c = dx + e | Number |
| 10 | A.5C | Substitution, fractions (harder) | Item 38, the whole solution | Solves px + qy = 0, y = x − k by substitution and checks it: x and y are fractions | Systems workspace |
| 22 | A.5C | Elimination (harder) | SAT `mm_sat_A_5C_2_elimination_pair_v21` | Solves a system where both equations must be scaled first | Ordered pair |
| 27 | A.2A | Open and closed endpoints | — | Writes the domain and range of a falling segment with an open left end | Two inequalities |
| 28 | A.2A | Discrete or continuous, from words | — | Boxes of muffins (a set) and gallons in a tank (an inequality) | A set and an inequality |
| 29 | A.2C | From a graph, fraction slope | — | Writes y = mx + b for a graphed line | Equation |
| 30 | A.2C | From a slope and a point, standard form | — | Writes Ax + By = C | Equation |
| 31 | A.3A | Two points with negatives | SAT `mm_sat_A_3A_1_slope-two-points_v21` | Finds the slope through two points, the first in quadrant III | Number |
| 32 | A.3A | Backward from standard form | SAT `mm_sat_A_3A_challenge_1_parameter-from-slope_v21` (item 24, reversed) | Finds k so that kx + By = C has a given slope | Number |
| 33 | A.5A | An equation from words | SAT `mm_sat_A_5A_challenge_2_equal_cost_v21` | Finds when two rental companies charge the same | Number |

The SAT items keep the bank's prompt, answer, generator and provenance; the builder adds hints, a "Let's back up" step, a "Watch out" line and plain-text worked steps (and keeps question 31's first point negative).

## Verification

- `node scripts/check-teacher-import.mjs teacher-import-jsons/algebra1-dol5/*.json`: both valid, 0 errors and 0 warnings; Honors ready for an Honors class, depth 4 of 4, CCMR 5 of 5, nothing replaced.
- `tests/platform/algebra1Dol5Review.test.mjs`:
  - each committed file is exactly what the builder writes;
  - the regular file is the blueprint twice (A.2A 2, A.2C 2, A.2I 4, A.3C 4, A.5A 4, A.5C 4, A.3A 2, A.3F 2, A.3G 2), and the Honors file has at least that;
  - **different angles:** for each TEKS, no two questions share an angle, and no two share both an answer type (read from the compiled question) and a representation. The regular file covers the first angles of the owner's list, and the Honors file covers all of them;
  - the section rules, no multiple choice, several answer formats, no `presentation` field;
  - three hints, a back-up step, worked steps and a "Watch out" line on every question;
  - **every key, for 24 versions of every question:** the answer is worked out in the test from what that version shows (the table, the graph, the equations, the story's numbers), never read from the key. The server's grader marks it right and marks plausible wrong answers wrong (two or more per question). Each version is also checked for clean numbers and a readable graph.

## Not verified here

- How the questions look in a browser (the tables, Kai's worked steps, the graph windows, the two-line graphs and their labels, the open circle in Honors 27) was not checked on a real screen. Check one student preview of each file after import.
- Honors 30 asks for standard form, but the equation box accepts any equivalent equation of the right line (y = mx + b is marked right too).
