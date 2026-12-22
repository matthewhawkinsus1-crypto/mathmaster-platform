# Lane: content fixes

- **Branch:** `claude/lane-content-fixes`, from `main` `d542afea7b2f`.
- **Job:** fix what `claude/lane-review-content-quality` found and nobody holds. The answer-checker lane re-ran every BLOCKER row; where its verdict differs from the review, this page follows the re-run (`docs/handoffs/lanes/content-quality-findings-check.md` on `claude/lane-answer-checker-survey`).
- **Row numbers** are the review's: 1 to 143 (lessons), T1 and T2 (secure tests), M1 to M222 and N1 to N295 (My Math Path banks).

## Duplicate check (22 December, `main` `d542afea7b2f`)

**Already fixed on `main`: none.** The review read `main` at `dc3ce3280`. Since then no file under `teacher-import-jsons/`, `seed/`, `drafts/`, `functions/seeds/` or `scripts/content/` has changed (`git diff --name-only dc3ce3280 d542afea7`). TIPS-RENAME changed the word on the screens, not a tip.

**Held by another lane: not built here.**

| Rows | Holder | State there |
|---|---|---|
| M1, M12, M90, M91 | answer-checker: PATH-BANK-KEYS-WRONG-EVERY-VERSION | audited; re-cut with `familyVersion` raised |
| M47 | answer-checker: PATH-BANK-REGRESSION-TOLERANCE (needs SIMILAR-PROBLEM-AVOIDS-ANSWER-FRACTION) | in its gates |
| T1 | answer-checker: SECURE-TEST-FACTORED-FORM-ACCEPTED | with its audit; "Multiply" and "Expand" stay refused (owner, Q153 and Q161) |
| 12 (units, 124 boxes) | answer-checker: NUMBER-BOX-ACCEPTS-OWN-UNIT, `functions/shared/fieldUnits.mjs` | go-ahead given (Q154); not cut |
| 46 (tips on 90 Step Algebra questions), and the review's rewrites of platform-built hints and tips | design: PLATFORM-WORDS | waits for the owner's yes |

**Held in part.**

| Rows | What is held | What is left |
|---|---|---|
| 45 (sort-board tip) | PLATFORM-WORDS rewrites the same line | its new words ("Choose a property you can check on every card") still do not fit a board that names its groups. Passed to the design lane; not cut here |
| M33 | the shape guard on `main` holds `l=...` on My Math Path | Live Challenge still marks it wrong; a label settles both |

**Nothing to do.** Row 31: refuted by the re-run (the editor turns "infinity" into the symbol).

**A secure test has already given it: listed, not changed.** T2 (`a2h_pr_monomial_rational_power`, refuses `(1/2)x/y`): the Algebra II Honors unit test was given (Q151). The secure DOL 2 has no finding.

**Held by nobody: everything else.** That is lesson rows 1 to 11, 13 to 30, 32 to 44, 47 to 143, and in the banks M2 to M11, M13 to M32, M34 to M46, M48 to M89, M92 to M222 and N1 to N295.

**Of those, the cause is in the checker or a tool, not in the question:** 5, 7, 11, 26, 29, 33, 39 (its rule), 43, and in the banks M7 to M11, M16, M29, M46, M48 to M50, M82. No lane holds these. Where the question's own words or settings can settle one, it is done here as content; the rest need a go-ahead by file and are listed under "Needs a go-ahead".

**Near neighbours, no overlap found.** `claude/lane-grades-6-8-tools` has pushed nothing yet and does not fix old questions. `claude/lane-grades-6-8-review` changed only the two grade 7 questions now on `main` (#860). WRITING-STANDARD measures lesson texts and changes none. The bank patches held by the answer-checker lane touch the same seed files in other families; only the release identity conflicts, and it is rebuilt.

## Needs a go-ahead

Checker or tool code, by file, from the re-run:

| Rows | File | What would change |
|---|---|---|
| 5, 52, M7, M16, M46 | `functions/shared/linearInequalityEquivalence.mjs`, `answerEquivalence.mjs`, `answerFormRules.mjs`, `functions/lib/mathPath.js` | a "solved form" rule: the letter alone on one side |
| 7 | `functions/shared/serverGrading/tools/systemsWorkspace/graphical.mjs` | the student's own point is required, and must be a solution |
| 26 | `src/tools/linearTableWorkbench/LinearTableWorkbench.jsx` | the panel names the two rows in x order |
| 29 | `functions/shared/simplifiedPolynomialForm.mjs` | one pair of brackets round the whole answer |
| 33 | `functions/shared/simplestRadicalFormEquivalence.mjs` | a fraction in brackets in front of a root |
| 11 | `functions/shared/answerEquivalence.mjs` | a thousands comma inside an equation |
| 43 | `src/tools/shared/CoordinatePlane.jsx`, `src/tools/systemsWorkspace/SystemsWorkspace.jsx` | separate snapping for x and y |
| M8 to M11, M29, M48 to M50, M82 | `functions/lib/mathPath.js` | unfinished or copied work in a Path box |

## Polish notes

Raised only.
