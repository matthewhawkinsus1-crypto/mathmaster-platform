# Content audit checklist

How a reviewer (human or agent) walks a teacher-import file so that no student meets a broken question or a grading error. Written 2026-12-05 for the overnight audits of the DOL #5 Review, Algebra I Module 4 Topic 1 and the Algebra II Honors Unit Test, which found real problems (PRs #706, #702, #713, #714).

Read `AGENTS.md` first, then find the existing tools: `scripts/check-teacher-import.mjs`; the server grader under `functions/shared/serverGrading/`; how a V5 file is compiled exactly as the teacher upload compiles it; how Question Family variants are generated per student; `tests/browser/everyQuestionRenders.mjs`; `tests/browser/teacherWorkflow/testCyclePreviewFixture.js`; and the sweep scripts in `scripts/` (`sweep-equivalence-verdicts.mjs`, `scripts/lib/pathBankAnswerSweep.mjs`, `graphIntervalSweep.mjs`, `systemsStepSweep.mjs`). Reuse them; don't build a parallel grader.

1. **Import check:** `node scripts/check-teacher-import.mjs <file>`: 0 errors. Read every warning and say whether it matters.
2. **Variants:** compile the file as the upload does and generate at least 60 student variants of every question (more for questions with many parameters). In every variant, the prompt, hints, back-up step, worked solution, "Watch out" line and any graph or table must have: no `{{...}}` left, no `NaN`, `undefined`, `Infinity`, `null`, `-0`, `+ -`, `- -`, `1x`, `0x`, `x^1`, unreduced fractions where a reduced one is expected, or ugly decimals; numbers that make sense in the story (no negative prices or people, no fractional people); no degenerate case (a slope of 0 or undefined, parallel or identical lines, a zero denominator, a repeated root) unless the question means it; the solution's numbers equal the key's; graph windows that contain every point the student must plot or read.
3. **Grading, through the real server grader, for every variant:**
   - the key gets full credit;
   - every equivalent form a student would reasonably type gets full credit: `1/2` vs `0.5` vs `.5`, `x = 3` vs `3`, `y = 2x + 3` vs `y = 3 + 2x`, spacing, a leading `$`, units where the prompt invites them, set and interval notation variants the prompt allows, ordered pairs with or without spaces, a radical vs a rational exponent where both are fair, factored forms in any order;
   - at least three plausible wrong answers (sign error, a common misconception, an off-by-one, the answer to a different part) are marked wrong;
   - partial credit and multi-part answers behave as the prompt implies;
   - graphing and workspace questions: the correct graph or steps pass, a nearly-right one fails for the right reason;
   - the feedback message a wrong answer gets makes sense for that wrong answer.
4. **On screen:** render every question in a real browser at 1440x900 and 390x844 (light theme; dark for a sample) with `everyQuestionRenders` or the preview fixture. Look at every screenshot yourself: math renders (no raw LaTeX or broken symbols), nothing overflows or overlaps, inputs are the right kind and size, graphs and figures are readable, long text wraps, nothing needs sideways scrolling on the phone. Then, for a sample of at least one question per answer type per file, type the right answer and a wrong one into the real UI and check the feedback, hints and tries behave.
5. **Assignment level:** section roles, feedback mode, attempts, hints, time, point weights and totals, Test Cycle settings (secure, retest, cap) where present, and that the README tells the teacher how to import it.

## Fix what's broken
- Fix every real content bug at its source (the builder script if the file has one, otherwise the JSON) and regenerate. Add a regression test for each one, in the file's existing test or a new `tests/platform/` test, and confirm it fails before the fix.
- A **platform** bug (the grader rejects a fair equivalent form, a renderer breaks) goes in its own small PR based on `origin/main`, with a test, clearly labelled. Never loosen grading so far that a wrong answer passes.
- Don't change what a question teaches, its TEKS, or its difficulty without saying so.
- Things that are judgment calls go in "Questions for the owner" with your recommendation, not into the file.

## Report
Post a PR comment titled **"Audit: walked every question"** on each PR you touched: per file, the number of questions and variants checked; a table of every problem found (question, what was wrong, a real example, the fix, the test); the equivalent forms tested and any that fail on purpose; screenshots of anything worth seeing (in `docs/screenshots/claude/<branch>/audit/`); what you didn't check; questions for the owner. Run `npm run lint` and `npm run test:platform` before pushing.


## Working safely in a long run
- Commit and push work in progress to your branch at least every 45 minutes (a WIP commit is fine), so nothing is lost if the run stops early.
- Fix content at its source and regenerate; never hand-edit a generated file that has a builder.
- Never merge, deploy, or change live data.
