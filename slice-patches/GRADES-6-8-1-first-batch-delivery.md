# Grades 6 to 8, patch 1: the first batch of questions

For audit ten. Questions, and the words the Graphing tool shows with seven of them. No change to marking, and no switch.

| | |
|---|---|
| Patch | `slice-patches/GRADES-6-8-1-first-batch.patch` |
| sha256 | `593aac4082ef0c724727646ae4fa63e57d6a4851bdb16cb119cc4b4a54e00745` |
| Base | `main` `d542afea7b2f`. It also merges cleanly on `main` `53cb8403c` (#895) |
| Head, tree | `1bc09e428ef2`, tree `abf68be671a1` |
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

**The hints and directions of the seven story graphs.** Audit eight found that the Graphing tool's last hint stated the slope, before any try. Finding it is the question. Looking further, I found that "How to do this" (also in Notes and Work View's Help) stated the whole equation. Now both speak of the story. The seven questions carry a new field, `storyHints`, and the server passes it on. I did not use the rule audit eight pointed to, because it would also change the hints on teachers' own questions. Every other question keeps the words it had.

**Still open, and not new:** the data sent to the browser holds the line, as it does for every Graphing question. A student who reads the page's network traffic can find it.

**One change from the plan.** The plan was 11 rewritten and 14 new. Rewriting 7.11A "negative constant" would have removed the only Step by Step practice with a negative constant. It also took the repository's count of Step Algebra items below the floor a test holds. So that question stays as it was, and the temperature story is a new question.

**Left out:** the four 6.11 questions. No tool that grades 6 may open can grade separate points.

## Proof

- **Keys and wrong answers.** `tests/platform/gradesSixToEightFirstBatch.test.mjs` works out each answer from the question as the student gets it, on 24 draws, and sends it to the real server grader. Every right answer passes, and at least three wrong ones fail.
- **No calculator in grades 6 and 7.** The same test holds the numbers small: whole numbers only, and one of any two numbers multiplied is 12 or less.
- **Planted faults:** 14 of 14 turned a test red, and 4 of 4 for the story hints and directions.
- **Writing.** The same test holds hints, feedback and sentences to the owner's word limits.
- **Suite:** `npm run -s test:platform`: running; the result will be added here.
- **Lint** exits 0. **Ledger:** `node scripts/switch-ledger.mjs --base d542afea7 --head HEAD` exits 0.

The first full run failed four tests, and each was a fault in my questions. Four choice questions broke the bank's rules for keys, and one lowered the Step Algebra count. All are fixed in later commits of this patch; no test was changed to pass.

## The release identity

As the lead ruled, `npm run release:path:build` is run as its own commit, after the questions. It rewrote two files:

- `functions-path-admin/release/coursePathReleaseV2.manifest.json`
- `src/platform/path/pathReleaseManifest.generated.js`

The release id goes from `course-path-v2-ae29536d56d74986` to `course-path-v2-4bdd34938c1e232a`. Nothing was published.

**What differs in the browser build**, with the build stamp and file-name hashes held fixed, out of 783 files:

- `Graphing2` (406 bytes larger): the story hints and directions.
- `pathToolContracts` and `editorPreflightWorker` (40 bytes larger each): the new field.
- `PathCoverageAudit` (same size): the release identity, on the administrator's page.
- Vite's own manifest (same size).

First load is unchanged: sign-in 133.7 KB, student home 691.0 KB, teacher home 802.0 KB (gzip).

## If main is deployed before anyone publishes a release

- **Students keep the release they have.** Their questions come from the stored bank (`pathQuestionBank` in Firestore). A deploy does not write to it.
- **Deploy Functions and Hosting before the release is published.** If Functions are old, the server drops `storyHints` and the seven questions show the old hints. Marking is right either way.
- **Nothing fails and nothing falls back.** Only the administrator's release page reads the new identity.
- **What the administrator sees** depends on the deploy:
  - Hosting alone: "Deployment mismatch", and the publish button is off.
  - `npm run deploy:path-admin` (path-admin functions, then Hosting): "Activation required".

**The publish step.** The MathMaster root administrator opens Administration, then "My Math Path content coverage", and presses "Publish certified course Path release". It adds 15 questions and changes 10. The public site's "1,161 practice question families" becomes 1,176 at that moment and not before.

## For whoever lands it

**PATH-BANK-KEYS lands first**, and this patch is recut on top. This patch does not touch the two questions that one edits (6.7D and 7.9C). I tried both together: its question changes apply cleanly, and its test passes with these questions. Only generated files clash: the two identity files and the switch-ledger records. Both are made again by their scripts.
