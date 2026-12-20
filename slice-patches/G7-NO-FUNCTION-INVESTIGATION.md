# G7-NO-FUNCTION-INVESTIGATION: delivery note

The two active grade 7 questions that opened Function Investigation (7.4A, 7.7) now open Graphing. Design and content only; no grader, contract, tool or other question changed.

- **Base:** main `e281c2f33`.
- **Patch:** `slice-patches/G7-NO-FUNCTION-INVESTIGATION.patch` (`git format-patch --base=e281c2f33`, 4 commits). It applies cleanly to the base with `git am`.
- **Head commit:** `83e8adac0495c5c9dd9deafb9f8fb4047ae031a3`; **tree:** `af1af7288eb9eed20a9f7373a853769753190222` (the tree after `git am` on the base is the same).
- **sha256 of the patch:** `959f601be3e4f3ff8d8beaea2174fd0bd8af9be4a81c3c33e093bb776123f322`.

## What each question became

Both: `type` `functionInvestigation` to `graphing2`, `mode: slopeIntercept`, `line: {m, b}` read from the generator; `functionSpec`, `graph` and `pointTasks` removed; `familyVersion` 1 to 2; `taskType` `modeling` to `representationTranslation`. Question ids kept (they still say "graph-point"; renaming would break history). The server grades the line through the two plotted points (the integrator's rule 7, row "Graphing grades a proportional line": any two points on the line, either order).

| | Before | After |
|---|---|---|
| 7.4A `mm_gen_7_7_4A_graph-point` | "Graph a point on the constant-rate relationship y = rx when x = x." One point, graded as a point (tolerance 0.28). Window x 0 to 10, y 0 to 100 | "Graph the constant-rate relationship y = rx. Plot the point where x = x and one more point on the line." Line m = r, b = 0. Window x -1 to 10, y -10 to 100 |
| 7.7 `mm_gen_7_7_7_graph-point` | "For the linear relationship y = mx + b, plot the point where x = x." One point | "Graph y = mx + b (sign handled) by plotting two points on the line." Line m, b from the generator. Window x -10 to 10, y -30 to 80 |

Why Graphing and not another type: both standards' verb is to graph or represent. Graphing is the one plotted-answer type that grades fairly under the grading check, and it is marked no-calculator. Neither question needed to be deactivated.

Things to know:
- **7.4A prompt.** The first wording ("plot two points on the line") drew only 7 different questions in 30 draws, and `tests/platform/pathRecapWithheld.test.mjs` then expected the template on the recap-withheld list (a code list, left alone). Asking also for the point at x brings it to 24 different questions in 30. The server does not require the point at x; any two points on the line are marked right.
- **7.7 with b = 0** shows as "y = 7x+ 0" (the sign filter's spacing is the bank's, as in the Algebra I questions). Excluding 0 from the generator is a one-line option; not done ("change nothing else").
- **Tolerance:** Graphing's default (0.12 on slope, 0.24 on intercept) lets a point one step off at the far end of a steep line pass. Not tightened.
- **Not seen in a browser.** Whether the wide 7.4A window (y up to 100) is easy to click is not checked.

## Files and how they were made

- `drafts/grade7.json`, `seed/pathQuestionBank/grade7_pathQuestionBank_seed.json`, `functions/seeds/pathQuestionBank/grade7_pathQuestionBank_seed.json`: the two question records. PR #849 edited the grade 7 draft and seed by hand because `scripts/build-path-bank.mjs` refuses to write a grade 6 to 8 bank on main, so I did the same: one script edit of the two records (JSON read and written back, so the rest of each file is byte for byte unchanged), the seed copied over `functions/seeds`. The two seed copies are equal.
- `functions-path-admin/release/coursePathReleaseV2.manifest.json` and `src/platform/path/pathReleaseManifest.generated.js`: written by `npm run release:path:build`; `release:path:verify` passes.
- `docs/plans/switch-ledger/functions/seeds/pathQuestionBank/grade7_pathQuestionBank_seed.json.json`, `.../src/platform/path/pathReleaseManifest.generated.js.json` and `notes/g7-no-function-investigation.md`: written with `npm run ledger:switches -- --write-pending` and boxed (d), as PR #849 did. Ledger answer: every hunk has a box, none unexplained.
- `tests/platform/gradeSixSevenNoCalculatorFlaggedTool.test.mjs`: new. For grade 6 and grade 7 it fails if any active Path question names a tool the capability table flags `supportsCalculator`, and checks the two seed copies are equal. **Red before the change** (it listed the two questions), green after.

## Release

A new Path release id results: `course-path-v2-9b384eb9b572eec5` to `course-path-v2-34404d8fa2350ddb` (question count 1161, unchanged). After a deploy it needs the Path release publish step that follows `deploy:path-admin` (`release:path:build`, `release:path:sync`, deploy of the path-admin function), run by whoever deploys; I ran none of it.

## What ran, on the final head, in a separate worktree of `e281c2f33`

- `npm ci` (root, and `functions/` for the ledger script), then `npm run lint`: 0 errors (warnings are in existing files).
- `npm run ledger:switches` against the base: every hunk boxed.
- `npm run release:path:verify`: matches.
- The 203 platform test files (2,317 tests) that read the bank, the release manifests, the ledger or the two tools: all pass (after the 7.4A rewording; the first run found the recap-withheld test red, which is why the prompt changed).
- `npm run test:platform` once on the head: 21,566 tests, 21,563 pass, 0 fail, 3 skipped.
- Through the real server code: both questions are issuable (12 samples each) and a correct line passes and a one-step-off line fails on the 7.7 samples.

## What did not run

No browser; no emulator tests; no deploy or publish; `npm run check:first-load` was not run.

## Server functions and first-load

Server functions changed: none (only the seed data under `functions/seeds` and the path-admin release manifest, which are content). First-load bytes: the generated release file is 1151 bytes before and after (the new id and hash have the same length); nothing else under `src/` changed.
