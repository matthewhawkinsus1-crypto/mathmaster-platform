# Grades 6 to 8, patch 1: the first batch of questions

For audit six. Questions only: no grader, no tool, no switch.

| | |
|---|---|
| Patch | `slice-patches/GRADES-6-8-1-first-batch.patch` |
| sha256 | `c28867727cdd5c15cf2882cea1f6f50bda4b5a73dd466a79b03387f8def6e6e2` |
| Base | `main` `d542afea7b2f`. It also merges cleanly on `main` `53cb8403c` (#895) |
| Head, tree | `b9000293e7cd`, tree `557e7f319c38` |
| Apply | `git am` on the base gives that tree |

## What it does

25 questions: 10 rewritten (`familyVersion` 1 to 2) and 15 new.

| Standard | Rewritten | New | What the student now does |
|---|---|---|---|
| 6.7A | 2 | 2 | Gives the exponents of a prime factorization; picks the equal expression |
| 6.10A | 3 | | Writes the equation for a story, then solves it |
| 7.11A | 1 | 1 | The same, with two steps |
| 8.8C | 2 | | Writes the equation, with the letter on both sides |
| 8.3C | 2 | | Picks the dilation rule, then uses it |
| 6.6C | | 2 | Graphs a story (Graphing tool) |
| 7.4A | | 2 | Graphs a constant rate |
| 7.7 | | 2 | Graphs a line from a start and a rate |
| 8.4B | | 3 | Graphs or reads a unit rate; says what the slope means |
| 8.12D | | 3 | Compares simple and compound interest over five years or more |

- The course bank goes from 1,161 to 1,176 questions; the whole bank from 3,337 to 3,352.
- Both copies of the bank are equal, and `drafts/` matches them.
- Nothing here opens Function Investigation.

**One change from the plan.** The plan was 11 rewritten and 14 new. Rewriting 7.11A "negative constant" would have removed the only Step by Step practice with a negative constant. It also took the repository's count of Step Algebra items below the floor a test holds. So that question stays as it was, and the temperature story is a new question.

**Left out:** the four 6.11 questions. No tool that grades 6 may open can grade separate points.

## Proof

- **Keys and wrong answers.** `tests/platform/gradesSixToEightFirstBatch.test.mjs` works out each answer from the question as the student gets it, on 24 draws, and sends it to the real server grader. Every right answer passes, and at least three wrong ones fail.
- **No calculator in grades 6 and 7.** The same test holds the numbers small: whole numbers only, and one of any two numbers multiplied is 12 or less.
- **Planted faults:** 14 of 14 turned a test red.
- **Writing.** The same test holds hints, feedback and sentences to the owner's word limits.
- **Suite:** `npm run -s test:platform`: running; the result will be added here.
- **Lint** exits 0. **Ledger:** `node scripts/switch-ledger.mjs --base d542afea7 --head HEAD` exits 0.

The first full run failed four tests, and each was a fault in my questions. Four choice questions broke the bank's rules for keys, and one lowered the Step Algebra count. All are fixed in later commits of this patch; no test was changed to pass.

## The release identity

As the lead ruled, `npm run release:path:build` is run as its own commit, after the questions. It rewrote two files:

- `functions-path-admin/release/coursePathReleaseV2.manifest.json`
- `src/platform/path/pathReleaseManifest.generated.js`

The release id goes from `course-path-v2-ae29536d56d74986` to `course-path-v2-99d6e17fa2e52ee6`. Nothing was published.

**The browser build differs from main by one file.** With the build stamp held fixed, only `PathCoverageAudit-*.js` changes (the administrator's release page). Its size is the same, 53,624 bytes. Its name changes, so the files that name it carry the new name. First load is unchanged: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.0 KB (gzip).

## If main is deployed before anyone publishes a release

- **Students keep the release they have.** Their questions come from the stored bank (`pathQuestionBank` in Firestore). A deploy does not write to it.
- **Nothing fails and nothing falls back.** Only the administrator's release page reads the new identity.
- **What the administrator sees** depends on the deploy:
  - Hosting alone: "Deployment mismatch", and the publish button is off.
  - `npm run deploy:path-admin` (path-admin functions, then Hosting): "Activation required".

**The publish step.** The MathMaster root administrator opens Administration, then "My Math Path content coverage", and presses "Publish certified course Path release". It adds 15 questions and changes 10. The public site's "1,161 practice question families" becomes 1,176 at that moment and not before.

## For whoever lands it

**PATH-BANK-KEYS lands first**, and this patch is recut on top. This patch does not touch the two questions that one edits (6.7D and 7.9C). I tried both together: its question changes apply cleanly, and its test passes with these questions. Only generated files clash: the two identity files and the switch-ledger records. Both are made again by their scripts.
