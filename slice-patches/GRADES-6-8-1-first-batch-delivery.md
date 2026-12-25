# Grades 6 to 8, patch 1: the first batch of questions

For audit ten. Questions, and the words the Graphing tool shows with seven of them. No change to marking, and no switch.

| | |
|---|---|
| Patch | `slice-patches/GRADES-6-8-1-first-batch.patch` |
| sha256 | `73b72c77764e32adbd16b8e154510b3b21c00195a9c2fadd544a6f440754ceb6` |
| Base | `main` `d542afea7b2f`. It also merges cleanly on `main` `53cb8403c` (#895) |
| Head, tree | `f92f220c7312`, tree `e08db53ad970` |
| Apply | `git am` on the base gives that tree |

## Recut on 25 December: these facts replace the ones below

- **Base:** `main` `ec2d0ec5700a`.
- **sha256:** `6aeee6b57ca4febc86d9cffe60de17bf79885f762775c11b93220cacf11a343e`.
- **End tree:** `d282c10ed199a953529674601701d5a0c6a73656`. `git am` on the base gives the same tree. 3 commits.
- **8 rewritten and 17 new, not 9 and 16.** `main` has since repaired 8.8C `table-check` itself. Its repair stays. The tank story that took its place is now a new question, `mm_gen_8_8_8C_tank-story`, with the same words.
- The course bank goes from 1,161 to 1,178 questions; the whole bank from 3,337 to 3,354. Publishing adds 17 and changes 8, and the public count becomes 1,178.
- The release id goes from `course-path-v2-6e3353892414f158` to `course-path-v2-107dbd3f7846dc5a`. Nothing was published.
- **PATH-BANK-KEYS is withdrawn**, so nothing has to land first.
- **Checked on the end of the whole set (patches 1, 2, 3, 5, 6, 7, 8):** 5,358 related tests pass, 0 fail (569 files). Lint, build and the first-load budget pass. The switch ledger, measured from `main`, exits 0 after every patch. The `polish-screens` job: 54 of its 54 checks pass on that end tree.
- **Not run on the recut:** the full platform suite, and the screens by eye. The suite and screen results further down are from the first cut.

## What it does

25 questions: 9 rewritten (`familyVersion` 1 to 2) and 16 new.

| Standard | Rewritten | New | What the student now does |
|---|---|---|---|
| 6.7A | 2 | 2 | Gives the exponents of a prime factorization; picks the equal expression |
| 6.10A | 3 | | Writes the equation for a story, then solves it |
| 7.11A | | 2 | The same, with two steps |
| 8.8C | 2 | | Writes the equation, with the letter on both sides |
| 8.3C | 2 | | Picks the dilation rule, then uses it |
| 6.6C | | 2 | Graphs a story (Graphing tool) |
| 7.4A | | 2 | Graphs a constant rate |
| 7.7 | | 2 | Graphs a line from a start and a rate |
| 8.4B | | 3 | Graphs or reads a unit rate; says what the slope means |
| 8.12D | | 3 | Compares simple and compound interest over five years or more |

- The course bank goes from 1,161 to 1,177 questions; the whole bank from 3,337 to 3,353.
- Both copies of the bank are equal, and `drafts/` matches them.
- Nothing here opens Function Investigation.

**The hints and directions of the seven story graphs.** Audit eight found that the Graphing tool's last hint stated the slope, before any try. Finding it is the question. Looking further, I found that "How to do this" (also in Notes and Work View's Help) stated the whole equation. Now both speak of the story. The seven questions carry a new field, `storyHints`, and the server passes it on. I did not use the rule audit eight pointed to, because it would also change the hints on teachers' own questions. Every other question keeps the words it had.

**Still open, and not new:** the data sent to the browser holds the line, as it does for every Graphing question. A student who reads the page's network traffic can find it.

**One change from the plan.** The plan was 11 rewritten and 14 new. Two of the 11 were 7.11A Step by Step questions, "subtract equation" and "negative constant". Rewriting them took away Step by Step practice, and took the repository's Step Algebra items below the 40 that `specialCaseEquationPreflight.test.mjs` needs. So both stay exactly as they were, and the ticket story and the temperature story are new questions. The count is 41, as on the base.

**Left out:** the four 6.11 questions. No tool that grades 6 may open can grade separate points.

## Proof

- **Keys and wrong answers.** `tests/platform/gradesSixToEightFirstBatch.test.mjs` works out each answer from the question as the student gets it, on 24 draws, and sends it to the real server grader. Every right answer passes, and at least three wrong ones fail.
- **No calculator in grades 6 and 7.** The same test holds the numbers small: whole numbers only, and one of any two numbers multiplied is 12 or less.
- **Planted faults:** 14 of 14 turned a test red, and 4 of 4 for the story hints and directions.
- **Writing.** The same test holds hints, feedback and sentences to the owner's word limits.
- **Suite:** `npm run -s test:platform`: 22,111 pass, 0 fail, 2 skipped.
- **Lint** exits 0. **Ledger:** `node scripts/switch-ledger.mjs --base d542afea7 --head HEAD` exits 0.

Earlier full runs failed, and each failure was a fault of mine. Four choice questions broke the bank's rules for keys. Two rewrites lowered the Step Algebra count. The snap note had moved out of the wording a test reads (`workViewHelpAndMethod.test.mjs`). All are fixed in later commits of this patch; no test was changed to pass. Audit ten found that the Step Algebra count was still low: a file the release build writes, which git ignores, had hidden it from my run. The runs above start without that file.

## The release identity

As the lead ruled, `npm run release:path:build` is run as its own commit, after the questions. It rewrote two files:

- `functions-path-admin/release/coursePathReleaseV2.manifest.json`
- `src/platform/path/pathReleaseManifest.generated.js`

The release id goes from `course-path-v2-ae29536d56d74986` to `course-path-v2-abf0ea5bcdf1e93d`. Nothing was published.

**What differs in the browser build**, with the build stamp and file-name hashes held fixed, out of 783 files:

- `Graphing2` (402 bytes larger): the story hints and directions.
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

**The publish step.** The MathMaster root administrator opens Administration, then "My Math Path content coverage", and presses "Publish certified course Path release". It adds 16 questions and changes 9. The public site's "1,161 practice question families" becomes 1,177 at that moment and not before.

## For whoever lands it

**PATH-BANK-KEYS lands first**, and this patch is recut on top. This patch does not touch the two questions that one edits (6.7D and 7.9C). I tried both together: its question changes apply cleanly, and its test passes with these questions. Only generated files clash: the two identity files and the switch-ledger records. Both are made again by their scripts.
