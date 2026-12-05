# Algebra I and Algebra I Honors — District DOL #5 Review

Two Assignment V5 teacher imports prepare students for DeSoto ISD's DOL #5 (week of Dec 7–11, 2026). Algebra I and Algebra I Honors share one blueprint of 13 items. Each review is one Practice section. The DOL itself is not in MathMaster.

The questions are written like the 2026 STAAR Algebra I released test: tables of values, graphs of real situations, word problems, "The table shows…" and "What is…". Each one mirrors a released item on the same TEKS with **new numbers and a new situation**. There is **no multiple choice**: where STAAR gives four choices, the student types the answer or builds it on a graph. A.3F and A.3G are not on the released form, so those questions are written from the TEKS.

| File | For | Questions |
|---|---|---|
| `Algebra1_DOL5_Review.json` | Algebra I classes | 13, one for each blueprint item |
| `Algebra1_DOL5_Review_Honors.json` | Algebra I Honors classes | 16: the same 13 places (three of them harder), then three Honors questions |

Both files are written by `scripts/content/build-algebra1-dol5-review.mjs`. Edit a question there, then run:

```bash
node scripts/content/build-algebra1-dol5-review.mjs
```

## Teacher setup

1. Import `Algebra1_DOL5_Review.json` for Algebra I classes and `Algebra1_DOL5_Review_Honors.json` for Algebra I Honors classes. Pre-Flight shows each one valid, with no errors or warnings.
2. For an Honors class, Pre-Flight keeps every question. Questions 8 and 11 of the Honors file are audited SAT items from MathMaster's CCMR bank, typed answers with no choices, so the file already meets the CCMR share.
   - Do not assign the regular file to an Honors class: Pre-Flight would replace its last two questions (A.3F and A.3G) with multiple-choice SAT items.
3. Students get 3 tries on each question, with hints and immediate feedback. **Every question gives each student their own numbers.**

Every answer type here was already on `main` before this review (typed boxes, sets, inequalities, graph a line, graph a system, the systems workspace), so no new code has to ship with it. If you are unsure the live build has these, check with `node scripts/release-firebase.mjs --whats-live`. The files have no `presentation` field; STAAR mode is a separate piece of work.

## What is in it

| # | TEKS | Mirrors released item | What the student does | Answer type |
|---|---|---|---|---|
| 1 | A.2A | 23 (kayak payments) | Reads a bike-payment table and writes the domain and range as sets | Two sets, e.g. {0, 1, 2, 3, 4, 5} |
| 2 | A.2C | 29 (table → function) | Writes f(x) = mx + b from four rows whose x-values skip | Typed equation |
| 3 | A.2I | 7 (two tables → system) | Writes the equations of Line 1 and Line 2 from their rows; Line 2 has no x = 0 row | Two typed equations |
| 4 | A.2I | 50 (two purchases → system) | Writes the system for two school-store purchases | Two typed equations |
| 5 | A.3C | 9 (graph y = −(2/3)x + 2) | Graphs y = −(p/q)x + b by plotting two points | Graph a line |
| 6 | A.3C | 49 (y-intercept from a graph) | Reads the y-intercept and the zero of a graphed line | Two typed numbers |
| 7 | A.5A | 17 (triangle perimeter) | Uses the distributive property in a perimeter equation, then finds two sides | Two typed numbers |
| 8 | A.5A | 36 (3(v + 2) = 2(v − 9)) | Solves a(w + b) = c(w − d) | Typed number |
| 9 | A.5C | 3 (two shirt prices) | Finds the number of adult T-shirts from a count and a total cost | Typed number |
| 10 | A.5C | 38 (6x + 3y = 0, y = x − 1) | Finds x, a fraction, by substitution | Typed fraction |
| 11 | A.3A | 24 (slope of 5x + 2y = 8) | Finds the slope of a standard-form line | Typed fraction |
| 12 | A.3F | — (from the TEKS) | Graphs a system of two lines and gives the crossing point | Graph a system |
| 13 | A.3G | — (from the TEKS) | Estimates from a savings graph when two people have saved the same, and how much | Two typed numbers, ±½ week and ±$5 |

Every question has three hints, a "Let's back up" step, a worked solution with steps, and a "Watch out" line. All 13 count the same, as on the DOL.

### The Honors file

Questions 1–7, 9, 12 and 13 are the regular file's. Three places are harder versions of the same skill, and three questions are added:

| # | TEKS | Source | What the student does | Answer type |
|---|---|---|---|---|
| 8 | A.5A | Digital SAT challenge, `mm_sat_A_5A_challenge_1_nested_both_sides_v21` (item 36, harder) | Solves a(x + b) + c = dx + e | Typed number |
| 10 | A.5C | Item 38, the whole solution | Solves px + qy = 0 and y = x − k by substitution and checks it: both values are fractions | Systems workspace (x and y) |
| 11 | A.3A | Digital SAT challenge, `mm_sat_A_3A_challenge_1_parameter-from-slope_v21` (item 24, reversed) | Finds k so that kx + By = C has a given slope | Typed number |
| 14 | A.2A | Item 44 (pages left to read) | Writes the reasonable domain and range of a reading graph as inequalities | Two inequalities |
| 15 | A.2C | Item 40 (truck rental) | Writes y = mx + b for a scooter rental from two trips; the rate is a decimal | Typed equation |
| 16 | A.3F | From the TEKS | Graphs a system with one line in standard form; the lines are parallel, so there is no solution | Graph a system |

The two SAT items keep the bank's prompt, answer, generator and provenance; the builder adds hints, a "Let's back up" step, a "Watch out" line and plain-text worked steps.

## Verification

- `node scripts/check-teacher-import.mjs teacher-import-jsons/algebra1-dol5/*.json`: both valid, 0 errors and 0 warnings; Honors ready for an Honors class, depth 4 of 4, CCMR 2 of 2, nothing replaced.
- `tests/platform/algebra1Dol5Review.test.mjs`:
  - each committed file is exactly what the builder writes;
  - the blueprint counts, the section rules (immediate feedback, hints, 3 tries, personalized numbers), no multiple choice, several answer formats, no `presentation` field;
  - three hints, a back-up step, worked steps and a "Watch out" line on every question;
  - **every key, for 24 versions of every question:** the answer is worked out in the test from what that version shows (the table, the graph, the equations, the story's numbers), never read from the key. The server's grader marks it right and marks plausible wrong answers wrong (two or more per question). Each version is also checked for clean numbers and a readable graph: the points a student plots are grid points inside the window.

## Not verified here

How the questions look in a browser (the tables, the graph windows and the two-line savings graph) was not checked on a real screen. Check one student preview of each file after import.
