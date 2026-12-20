# Answer-checker survey: the boxes of QUESTION-FIXES

Every hunk this patch adds under `functions/` and `src/` is box **(d), a fix**. These are the owner's decisions Q30c and Q30d, accepted on 2026-12-19 from `docs/plans/2026-12-19-answer-checker-survey.md` (branch `claude/lane-answer-checker-survey`).

They are content only: no grader or other code changes.

- **Under `functions/seeds/pathQuestionBank/`.** The question text and response fields.
  - The Algebra I seed is rebuilt from `drafts/fidelity-v2` by `scripts/build-algebra-fidelity-v2-production-seeds.mjs`.
  - The grade 7 and 8 seeds are edited as their drafts are. `scripts/build-path-bank.mjs` refuses to write any grade 6–8 bank on `main` too, because of candidate-quality standards (7.3A, 8.8C) that this patch does not touch.
  - A.11B changes the kind of a field, so it moves to `familyVersion` 4.
  - A2.7A is left as it is on `main`: a test requires its typed final complex-number box.
- **`src/platform/path/pathReleaseManifest.generated.js`.** The Path release identity, written by `npm run release:path:build` because the bank changed. It holds the release id and content hash only.

Proof: after the patch, the survey's rows for the 13 questions have no B1 and no B5 finding. Their Q30f rows are left as they are.
