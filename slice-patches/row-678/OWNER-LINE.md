# Row 678: the owner's line (nothing built)

**Question, one line:** When a student types a rounded answer that we accept, such as 0.667 for 2/3, may "solution" be marked right and "extraneous" wrong?

**What the student sees:** Solve √(3x − 1) = 1, step by step. The answer is 2/3. The student types 0.667 (or 0.67), fills in both sides as 1 and 1, and chooses "solution" or "extraneous".

| The student types | and chooses | Marked today | Marked after a yes |
| --- | --- | --- | --- |
| 2/3 | solution | right, 5 of 5 parts | the same |
| 2/3 | extraneous | that part wrong, 4 of 5 | the same |
| 0.667 or 0.67 | solution | **that part wrong, 4 of 5 (80%)** | **right, 5 of 5** |
| 0.667 or 0.67 | extraneous | **right, 5 of 5** | **that part wrong, 4 of 5** |

**Recommendation:** yes. The rounded number is already accepted as the answer in the parts before and after this one.

**Reach:** only the step-by-step radical question of the Sign and Solution tool. No lesson or seed file in the repository was found that uses it; a teacher can write one.

**File:** `functions/shared/serverGrading/tools/signSolutionAnalyzer.mjs`, grading code, so the integrator's written yes comes first. What is already stored is not marked again by this.

**The failing test:** `roundedRootDecision.failing.mjs` beside this page. On `a03ea60b50c3`: 6 tests, 2 pass (2/3), 4 fail (0.667 and 0.67).
